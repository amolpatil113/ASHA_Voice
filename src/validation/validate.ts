export interface BPCheck { plausible: boolean; high: boolean }

export function checkBP(sys: number, dia: number): BPCheck {
  const plausible = sys >= 70 && sys <= 260 && dia >= 40 && dia <= 160 && sys > dia
  const high = sys >= 140 || dia >= 90
  return { plausible, high }
}

export function parseBPString(bp: string | number | null | undefined): { sys: number; dia: number } | null {
  if (typeof bp !== 'string') return null
  const m = bp.match(/^(\d{2,3})\/(\d{2,3})$/)
  return m ? { sys: parseInt(m[1], 10), dia: parseInt(m[2], 10) } : null
}

/** Never diagnoses. Only flags for referral. */
export function needsReferral(category: string, fields: Record<string, unknown>): boolean {
  if (category === 'antenatal') {
    const bp = parseBPString(fields.bp as string)
    return !!bp && checkBP(bp.sys, bp.dia).high
  }
  if (category === 'illness') return fields.referral === 'Yes'
  return false
}
