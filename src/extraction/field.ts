import type { Category, FieldValue } from '../forms/schemas'
import { extractBP, extractDuration, extractExtraction, extractName, extractPregnancyMonths, extractWeightKg, tokens, toNumber } from './extract'
import { NO_WORDS, YES_WORDS } from './lexicon'

/** Parse a spoken answer to ONE specific field. Returns null if nothing usable was heard. */
export function parseField(key: string, category: Category, text: string): FieldValue {
  const toks = tokens(text).map(t => t.toLowerCase())
  switch (key) {
    case 'name': {
      const n = extractName(text)
      return n
    }
    case 'months': {
      const m = extractPregnancyMonths(text)
      if (m) return m
      const n = toks.map(toNumber).find(x => x !== null && x >= 1 && x <= 10)
      return n ?? null
    }
    case 'bp': {
      const b = extractBP(text)
      return b ? `${b.sys}/${b.dia}` : null
    }
    case 'weight': {
      const w = extractWeightKg(text)
      if (w) return w
      const n = toks.map(toNumber).find(x => x !== null && x > 0.5 && x < 8)
      return n ?? null
    }
    case 'nextVisit':
    case 'nextDose': {
      const d = extractDuration(text)
      return d ? d.label : null
    }
    case 'date': {
      if (toks.some(t => ['aaj', 'आज', 'today'].includes(t))) return 'Today'
      if (toks.some(t => ['kal', 'कल', 'काल', 'yesterday'].includes(t))) return 'Yesterday'
      return null
    }
    case 'referral': {
      if (toks.some(t => NO_WORDS.includes(t))) return 'No'
      if (toks.some(t => YES_WORDS.includes(t))) return 'Yes'
      return extractExtraction(text, category).fields.referral ?? null
    }
    default:
      return extractExtraction(text, category).fields[key] ?? null
  }
}

/** Merge corrections spoken in the confirm phase. Never touches name unless explicitly asked. */
export function correctionFields(category: Category, text: string): Record<string, FieldValue> {
  const f = extractExtraction(text, category).fields
  const out: Record<string, FieldValue> = {}
  for (const [k, v] of Object.entries(f)) if (k !== 'name' && v !== null && v !== undefined) out[k] = v
  return out
}
