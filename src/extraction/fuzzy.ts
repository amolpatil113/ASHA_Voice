export function levenshtein(a: string, b: string): number {
  const x = a.toLowerCase(), y = b.toLowerCase()
  const dp = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)])
  for (let j = 0; j <= y.length; j++) dp[0][j] = j
  for (let i = 1; i <= x.length; i++)
    for (let j = 1; j <= y.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1))
  return dp[x.length][y.length]
}

/** Closest known names (e.g. existing patients) to a heard name. Returns up to n. */
export function closestNames(heard: string, known: string[], n = 3): string[] {
  const uniq = Array.from(new Set(known))
  return uniq
    .map(k => ({ k, d: levenshtein(heard, k) / Math.max(heard.length, k.length, 1) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map(r => r.k)
}
