export function buildSampleData(username = 'Muh5895') {
  const days = [];
  const today = new Date('2026-12-19T00:00:00Z');
  const totalDays = 52 * 7 + 6;
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (totalDays - 1));

  // Deterministic pseudo-random contribution calendar with a clear 19-day streak.
  let seed = 42;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < totalDays; i += 1) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const iso = d.toISOString().slice(0, 10);

    let count = 0;
    if (i >= 210 && i <= 228) {
      count = 3 + (i % 6);
    } else if (i >= totalDays - 5) {
      count = 2 + (i % 4);
    } else {
      const r = nextRand();
      if (r > 0.88) count = 9;
      else if (r > 0.72) count = 5;
      else if (r > 0.52) count = 2;
      else if (r > 0.38) count = 1;
    }

    const level =
      count === 0
        ? 'NONE'
        : count <= 2
          ? 'FIRST_QUARTILE'
          : count <= 4
            ? 'SECOND_QUARTILE'
            : count <= 7
              ? 'THIRD_QUARTILE'
              : 'FOURTH_QUARTILE';

    days.push({ date: iso, contributionCount: count, contributionLevel: level });
  }

  const weeks = [];
  for (let w = 0; w < days.length; w += 7) {
    weeks.push({ contributionDays: days.slice(w, w + 7) });
  }

  const totalContributions = days.reduce((s, d) => s + d.contributionCount, 0);

  return {
    isSample: true,
    username,
    followers: 12,
    stats: {
      commits: 418,
      prs: 24,
      issues: 14,
      stars: 19,
      repos: 12,
    },
    calendar: {
      totalContributions,
      weeks,
      days,
    },
    languages: [
      { name: 'TypeScript', size: 420000 },
      { name: 'Kotlin', size: 310000 },
      { name: 'CSS', size: 95000 },
      { name: 'HTML', size: 65000 },
      { name: 'JavaScript', size: 60000 },
      { name: 'Shell', size: 50000 },
    ],
  };
}
