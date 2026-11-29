import { NO_WORDS, ORDINALS, YES_WORDS } from './lexicon'
import { classify, extractBP, extractDuration, extractName, normalize, tokens } from './extract'
import type { Category } from '../forms/schemas'

export type Command =
  | { type: 'yes' }
  | { type: 'no' }
  | { type: 'change_date' }
  | { type: 'ordinal'; n: number }
  | { type: 'switch_form'; category: Category }
  | { type: 'correct_bp'; bp: string }
  | { type: 'correct_date'; value: string }
  | { type: 'correct_name'; value: string }
  | { type: 'unknown' }

const DATE_WORDS = ['date', 'tareekh', 'tarikh', 'तारीख', 'तारिख', 'तारीक']
const CHANGE_WORDS = ['badlo', 'badalo', 'badla', 'change', 'बदलो', 'बदला', 'बदल']

export function parseCommand(text: string): Command {
  const toks = tokens(text).map(t => t.toLowerCase())
  const norm = normalize(text).toLowerCase()

  // "nahi, ye teeka hai" -> switch form (kept before plain "no")
  const cat = classify(text)
  if (cat && toks.some(t => NO_WORDS.includes(t))) return { type: 'switch_form', category: cat }

  const bp = extractBP(text)
  if (bp) return { type: 'correct_bp', bp: `${bp.sys}/${bp.dia}` }

  if (toks.some(t => DATE_WORDS.includes(t)) && toks.some(t => CHANGE_WORDS.includes(t))) return { type: 'change_date' }

  const dur = extractDuration(text)
  if (dur && toks.some(t => DATE_WORDS.includes(t))) return { type: 'correct_date', value: dur.label }

  if (toks.length <= 3) {
    if (toks.some(t => NO_WORDS.includes(t))) return { type: 'no' }
    if (toks.some(t => YES_WORDS.includes(t))) return { type: 'yes' }
    const ord = toks.map(t => ORDINALS[t]).find(Boolean)
    if (ord) return { type: 'ordinal', n: ord }
  }
  if (norm.includes('naam') || norm.includes('name') || norm.includes('नाम') || norm.includes('नाव')) {
    const n = extractName(text.replace(/.*(naam|name|नाम|नाव)\s*/i, ''))
    if (n) return { type: 'correct_name', value: n }
  }
  if (toks.some(t => NO_WORDS.includes(t))) return { type: 'no' }
  if (toks.some(t => YES_WORDS.includes(t))) return { type: 'yes' }
  return { type: 'unknown' }
}
