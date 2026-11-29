import type { Category, Fields } from '../forms/schemas'
import {
  BP_SEP, DAY_UNITS, KEYWORDS, KILO_UNITS, LATER_WORDS, MEDICINES, MONTH_LATER_UNITS, MONTH_UNITS, MULTIWORD_ANTENATAL, NAME_STOP,
  NEXT_WORDS, NUMBER_WORDS, ORD_MONTH, SAADE_WORDS, SYMPTOMS, VACCINES, WEEK_UNITS,
} from './lexicon'

export interface Extraction {
  category: Category | null
  fields: Fields
  transcript: string
  bp?: { sys: number; dia: number }
}

const DEV_DIGITS = '०१२३४५६७८९'

export function normalize(text: string): string {
  return text
    .replace(/[०-९]/g, d => String(DEV_DIGITS.indexOf(d)))
    .replace(/blood\s*pressure|ब्लड\s*प्रेशर|रक्तदाब|रक्तचाप|बीपी|बी\.?पी\.?/gi, ' bp ')
    .replace(/बाय|बाई/g, ' by ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function tokens(text: string): string[] {
  return normalize(text).split(/[\s,।;?!]+|\.(?=\s|$)/).filter(Boolean)
}

export function toNumber(tok: string | undefined): number | null {
  if (!tok) return null
  const t = tok.toLowerCase()
  if (/^\d+(\.\d+)?$/.test(t)) return parseFloat(t)
  return t in NUMBER_WORDS ? NUMBER_WORDS[t] : null
}

/** "ek sau pachas" -> 150, "sau" -> 100, "teen" -> 3. Returns the value and how many tokens it used. */
export function spokenNumber(toks: string[], i: number): { value: number; len: number } | null {
  const v0 = toNumber(toks[i])
  if (v0 === null) return null
  let value = v0, len = 1
  if (v0 < 10 && toNumber(toks[i + 1]) === 100) { value = v0 * 100; len = 2 }
  if (value >= 100 && value % 100 === 0) {
    const nxt = toNumber(toks[i + len])
    if (nxt !== null && nxt > 0 && nxt < 100) { value += nxt; len++ }
  }
  return { value, len }
}

const has = (list: string[], tok: string) => list.includes(tok.toLowerCase())

export function classify(text: string): Category | null {
  const norm = normalize(text).toLowerCase()
  const toks = tokens(text).map(t => t.toLowerCase())
  // newborn and immunisation are more specific than illness words like "bukhar".
  const order: Category[] = ['newborn', 'immunisation', 'antenatal', 'illness']
  for (const cat of order) {
    if (toks.some(t => KEYWORDS[cat].includes(t))) return cat
    if (cat === 'antenatal' && MULTIWORD_ANTENATAL.test(norm)) return cat
  }
  return null
}

export function extractBP(text: string): { sys: number; dia: number } | null {
  const n = normalize(text).toLowerCase()
  const m = n.match(/(\d{2,3})\s*(?:by|upon|over|upar|ऊपर|bata|बटा|\/|-|x)\s*(\d{2,3})/) || n.match(/\bbp\b\s*(\d{2,3})\s+(\d{2,3})/)
  if (m) return { sys: parseInt(m[1], 10), dia: parseInt(m[2], 10) }
  // Spoken number words: "bp ek sau pachas by sau"
  const toks = tokens(text).map(t => t.toLowerCase())
  const k = toks.findIndex((t, idx) => idx > 0 && BP_SEP.includes(t) && toNumber(toks[idx + 1]) !== null)
  if (k > 0) {
    const right = spokenNumber(toks, k + 1)
    for (let s = Math.max(0, k - 3); s < k; s++) {
      const left = spokenNumber(toks, s)
      if (left && s + left.len === k && right) return { sys: left.value, dia: right.value }
    }
  }
  return null
}

interface Span { value: number; unit: 'week' | 'day' | 'month'; later: boolean }

function findDurations(toks: string[]): Span[] {
  const out: Span[] = []
  const low = toks.map(t => t.toLowerCase())
  for (let i = 0; i < low.length - 1; i++) {
    const n = toNumber(low[i])
    if (n === null || n >= 100) continue
    const u = low[i + 1]
    const later = LATER_WORDS.includes(low[i + 2] ?? '') || (low[i + 2] === 'ke' && LATER_WORDS.includes(low[i + 3] ?? ''))
    if (has(WEEK_UNITS, u)) out.push({ value: n, unit: 'week', later })
    else if (has(DAY_UNITS, u)) out.push({ value: n, unit: 'day', later })
    else if (has(MONTH_UNITS, u)) out.push({ value: n, unit: 'month', later })
    else if (has(MONTH_LATER_UNITS, u)) out.push({ value: n, unit: 'month', later: true })
  }
  return out
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

export function extractDuration(text: string): { days: number; label: string } | null {
  const toks = tokens(text)
  const spans = findDurations(toks)
  const d = spans.find(s => s.unit !== 'month') ?? spans.find(s => s.unit === 'month' && s.later)
  if (d) {
    const days = d.unit === 'week' ? d.value * 7 : d.unit === 'day' ? d.value : d.value * 30
    return { days, label: plural(d.value, d.unit) }
  }
  const low = toks.map(t => t.toLowerCase())
  // "agle hafte", "next week", "pudhchya aathvadyat"
  for (let i = 0; i < low.length - 1; i++) {
    if (NEXT_WORDS.includes(low[i]) && has(WEEK_UNITS, low[i + 1])) return { days: 7, label: '1 week' }
  }
  if (low.some(t => ['kal', 'tomorrow', 'udya', 'कल', 'उद्या'].includes(t))) return { days: 1, label: 'tomorrow' }
  if (low.some(t => ['parso', 'परसों', 'parva', 'परवा'].includes(t))) return { days: 2, label: '2 days' }
  return null
}

export function extractPregnancyMonths(text: string): number | null {
  const toks = tokens(text)
  const m = findDurations(toks).find(s => s.unit === 'month' && !s.later)
  if (m && m.value >= 1 && m.value <= 10) return m.value
  const low = toks.map(t => t.toLowerCase())
  for (let i = 0; i < low.length - 1; i++) {
    if (low[i] in ORD_MONTH && has(MONTH_UNITS, low[i + 1])) return ORD_MONTH[low[i]]
  }
  return null
}

function findFromLexicon(toks: string[], lex: Array<{ name: string; words: string[] }>): string[] {
  const low = toks.map(t => t.toLowerCase())
  return lex.filter(e => e.words.some(w => low.includes(w))).map(e => e.name)
}

function titleCase(s: string): string {
  return s.replace(/(^|\s)([a-z])/g, (_m, a, b) => a + b.toUpperCase())
}

export function extractName(text: string): string | null {
  const raw = normalize(text)
  const marked = raw.match(/(?:\bnaam\b|\bname\b|नाम|नाव)\s*:?\s*([^\d,]+?)(?:,|$| ko | ki | ka | la | che )/i)
  if (marked) return titleCase(marked[1].trim().split(/\s+/).slice(0, 4).join(' '))
  const first = raw.split(/[,।]/)[0]
  const toks = first.split(/\s+/).filter(Boolean)
  const name: string[] = []
  for (const t of toks) {
    const low = t.toLowerCase()
    if (/\d/.test(t) || NAME_STOP.has(low) || toNumber(t) !== null) break
    if (Object.values(KEYWORDS).some(l => l.includes(low))) break
    if (MEDICINES.some(m => m.words.includes(low)) || VACCINES.some(v => v.words.includes(low))) break
    name.push(t)
    if (name.length === 4) break
  }
  return name.length ? titleCase(name.join(' ')) : null
}

export function extractWeightKg(text: string): number | null {
  const n = normalize(text).toLowerCase()
  const m = n.match(/(\d+(?:\.\d+)?)\s*(?:kg|kgs|kilo|kilos|किलो|किग्रा|केजी|kilogram)/)
  if (m) return parseFloat(m[1])
  const toks = tokens(text).map(t => t.toLowerCase())
  for (let i = 0; i < toks.length - 1; i++) {
    if (['dhai', 'ढाई', 'adich', 'अडीच'].includes(toks[i]) && has(KILO_UNITS, toks[i + 1])) return 2.5
    if (['dedh', 'देढ़', 'दीड'].includes(toks[i]) && has(KILO_UNITS, toks[i + 1])) return 1.5
    if (SAADE_WORDS.includes(toks[i])) {
      const v = toNumber(toks[i + 1])
      if (v !== null && has(KILO_UNITS, toks[i + 2] ?? '')) return v + 0.5
    }
  }
  return null
}

export function extractFeeding(text: string): string | null {
  const n = normalize(text).toLowerCase()
  if (/(breast|stanpan|स्तनपान|दूध पिला|dudh pila|doodh pila|दूध पाज|स्तन)/.test(n)) return 'Breastfeeding'
  if (/(formula|डिब्बे|bottle|बोतल)/.test(n)) return 'Formula'
  return null
}

export function extractExtraction(text: string, forced?: Category): Extraction {
  const transcript = text
  const toks = tokens(text)
  const category = forced ?? classify(text)
  const fields: Fields = {}
  const bp = extractBP(text) ?? undefined
  const dur = extractDuration(text)
  const name = extractName(text)

  switch (category) {
    case 'antenatal': {
      fields.name = name
      fields.months = extractPregnancyMonths(text)
      fields.bp = bp ? `${bp.sys}/${bp.dia}` : null
      const meds = findFromLexicon(toks, MEDICINES)
      fields.medicines = meds.length ? meds.join(' + ') : null
      fields.nextVisit = dur ? dur.label : null
      break
    }
    case 'immunisation': {
      fields.name = name
      const v = findFromLexicon(toks, VACCINES)
      fields.vaccine = v.length ? v.join(' + ') : null
      const low = toks.map(t => t.toLowerCase())
      fields.date = low.some(t => ['aaj', 'आज', 'today'].includes(t)) ? 'Today' : low.some(t => ['kal', 'कल', 'yesterday', 'काल'].includes(t)) && !dur ? 'Yesterday' : null
      fields.nextDose = dur ? dur.label : null
      break
    }
    case 'newborn': {
      fields.name = name
      fields.weight = extractWeightKg(text)
      fields.feeding = extractFeeding(text)
      fields.nextVisit = dur ? dur.label : null
      break
    }
    case 'illness': {
      fields.name = name
      const s = findFromLexicon(toks, SYMPTOMS)
      fields.symptoms = s.length ? s.join(' + ') : null
      const meds = findFromLexicon(toks, MEDICINES)
      const none = /(koi dawai nahi|no medicine|औषध नाही|दवाई नहीं|दवा नहीं)/i.test(normalize(text))
      fields.medicine = meds.length ? meds.join(' + ') : none ? 'None given' : null
      const n = normalize(text).toLowerCase()
      const negated = /(refer|रेफर)\s+(nahi|nahin|नहीं|नाही|kele nahi|kiya nahi)|(nahi|nahin|नहीं)\s+(refer|रेफर)/.test(n)
      fields.referral = negated ? 'No' : /(refer|hospital|अस्पताल|रेफर|दवाखान|रुग्णालय)/.test(n) ? 'Yes' : null
      break
    }
  }
  return { category, fields, transcript, bp }
}
