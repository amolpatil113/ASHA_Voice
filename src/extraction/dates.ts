export function labelToDays(label: string | number | null | undefined): number | null {
  if (typeof label !== 'string') return null
  const l = label.toLowerCase()
  if (l === 'today') return 0
  if (l === 'tomorrow') return 1
  const m = l.match(/(\d+)\s*(week|weeks|day|days|month|months)/)
  if (!m) return null
  const n = parseInt(m[1], 10)
  return m[2].startsWith('week') ? n * 7 : m[2].startsWith('day') ? n : n * 30
}

export function isoDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function addDaysISO(from: Date, days: number): string {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  return isoDate(d)
}
