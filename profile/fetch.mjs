import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'config.json');
const outDir = path.join(__dirname, 'data');
const outPath = path.join(outDir, 'github.json');

const QUERY = `
query ProfileStats($login: String!) {
  user(login: $login) {
    login
    name
    followers {
      totalCount
    }
    pullRequests {
      totalCount
    }
    issues {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalRepositoryContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
    repositories(
      first: 100
      ownerAffiliations: OWNER
      isFork: false
      orderBy: { field: STARGAZERS, direction: DESC }
    ) {
      totalCount
      nodes {
        name
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
  }
}
`;

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    console.log('No GITHUB_TOKEN set; skipping GitHub API fetch. Sample data will be used.');
    return;
  }

  const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
  const username = config.username;

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': `${username}-profile-cards`,
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { login: username },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub GraphQL error ${response.status}: ${body}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL returned errors: ${JSON.stringify(payload.errors)}`);
  }

  const user = payload.data?.user;
  if (!user) {
    throw new Error(`GitHub user "${username}" not found.`);
  }

  const cc = user.contributionsCollection;
  const repoNodes = user.repositories?.nodes ?? [];
  const stars = repoNodes.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);

  const languageMap = new Map();
  for (const repo of repoNodes) {
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge.node?.name;
      if (!name) continue;
      const prev = languageMap.get(name) ?? { name, color: edge.node?.color || null, size: 0 };
      prev.size += edge.size || 0;
      languageMap.set(name, prev);
    }
  }

  const languages = [...languageMap.values()]
    .filter((l) => l.size > 0)
    .sort((a, b) => b.size - a.size);

  const days = (cc.contributionCalendar?.weeks ?? []).flatMap((w) => w.contributionDays ?? []);

  const result = {
    fetchedAt: new Date().toISOString(),
    username: user.login,
    followers: user.followers?.totalCount ?? 0,
    stats: {
      commits: (cc.totalCommitContributions ?? 0) + (cc.restrictedContributionsCount ?? 0),
      prs: user.pullRequests?.totalCount ?? cc.totalPullRequestContributions ?? 0,
      issues: user.issues?.totalCount ?? cc.totalIssueContributions ?? 0,
      stars,
      repos: user.repositories?.totalCount ?? repoNodes.length,
    },
    calendar: {
      totalContributions: cc.contributionCalendar?.totalContributions ?? 0,
      weeks: cc.contributionCalendar?.weeks ?? [],
      days,
    },
    languages,
  };

  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  console.log(`Saved GitHub profile data for ${username} to ${path.relative(rootDir, outPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
