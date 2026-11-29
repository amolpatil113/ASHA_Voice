import type { Lang } from './strings'

// Rule-based Roman -> Devanagari for names and values. Approximate by design (no model, works offline).
const DICT: Record<string, string> = {
  sunita: 'सुनीता', meena: 'मीना', devi: 'देवी', bai: 'बाई', kavita: 'कविता', kavitha: 'कविता', aarav: 'आरव', arav: 'आरव',
  baby: 'बेबी', ramesh: 'रमेश', geeta: 'गीता', gita: 'गीता', sita: 'सीता', radha: 'राधा', lakshmi: 'लक्ष्मी', laxmi: 'लक्ष्मी',
  anita: 'अनिता', savita: 'सविता', sangeeta: 'संगीता', priya: 'प्रिया', kumari: 'कुमारी', ravi: 'रवि', sharda: 'शारदा',
  rekha: 'रेखा', pooja: 'पूजा', puja: 'पूजा', asha: 'आशा', sunil: 'सुनील', suresh: 'सुरेश', mahesh: 'महेश', ganesh: 'गणेश',
  shanti: 'शांती', shobha: 'शोभा', vandana: 'वंदना', sushila: 'सुशीला', parvati: 'पार्वती', kamla: 'कमला', kamal: 'कमल',
  ram: 'राम', shyam: 'श्याम', mohan: 'मोहन', rani: 'राणी', sonal: 'सोनल', pratiksha: 'प्रतीक्षा', swati: 'स्वाती', sarita: 'सरिता',
}
const CONS: Array<[string, string]> = [
  ['chh', 'छ'], ['ksh', 'क्ष'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'],
  ['k', 'क'], ['g', 'ग'], ['c', 'क'], ['j', 'ज'], ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'], ['b', 'ब'], ['m', 'म'], ['y', 'य'],
  ['r', 'र'], ['l', 'ल'], ['v', 'व'], ['w', 'व'], ['s', 'स'], ['h', 'ह'], ['f', 'फ'], ['z', 'ज'], ['q', 'क'], ['x', 'क्स'],
]
const VOW: Array<[string, string, string]> = [ // roman, independent, matra
  ['aa', 'आ', 'ा'], ['ee', 'ई', 'ी'], ['ii', 'ई', 'ी'], ['oo', 'ऊ', 'ू'], ['uu', 'ऊ', 'ू'], ['ai', 'ऐ', 'ै'], ['au', 'औ', 'ौ'],
  ['a', 'अ', ''], ['i', 'इ', 'ि'], ['u', 'उ', 'ु'], ['e', 'ए', 'े'], ['o', 'ओ', 'ो'],
]

function word(w: string): string {
  const lw = w.toLowerCase()
  if (DICT[lw]) return DICT[lw]
  let out = ''
  let pending = false // last char was a consonant that still has its inherent vowel
  let i = 0
  while (i < lw.length) {
    const rest = lw.slice(i)
    const v = VOW.find(([r]) => rest.startsWith(r))
    if (v) {
      const atEnd = i + v[0].length === lw.length
      if (pending) {
        // Names ending in a/i after a consonant are usually long: Sunita -> ता, Devi -> वी.
        out += atEnd && v[0] === 'a' ? 'ा' : atEnd && v[0] === 'i' ? 'ी' : v[2]
        pending = false
      } else out += v[1]
      i += v[0].length
      continue
    }
    const c = CONS.find(([r]) => rest.startsWith(r))
    if (c) {
      const next = lw[i + c[0].length]
      if (pending) out += '्'
      // n or m before another consonant is written as an anusvara in names: Sangeeta, Hemant.
      if ((c[0] === 'n' || c[0] === 'm') && next && !/[aeiouyh]/.test(next) && out && pending === false && /[ािीुूेैोौा]$|[\u0915-\u0939]$/.test(out)) {
        out += 'ं'; i += 1; continue
      }
      out += c[1]; pending = true; i += c[0].length
      continue
    }
    i++ // unknown character: skip
  }
  return out
}

/** Roman -> Devanagari for a person's name. Text already in Devanagari is returned unchanged. */
export function translitName(name: string): string {
  if (/[\u0900-\u097F]/.test(name)) return name
  return name.split(/\s+/).filter(Boolean).map(word).join(' ')
}

const VALUES: Record<Lang, Record<string, string>> = {
  hi: {
    Iron: 'आयरन', IFA: 'आईएफए', Calcium: 'कैल्शियम', 'Folic acid': 'फोलिक एसिड', ORS: 'ओआरएस', Paracetamol: 'पैरासिटामोल', Zinc: 'जिंक',
    Fever: 'बुखार', Cough: 'खांसी', Cold: 'सर्दी', Diarrhoea: 'दस्त', Vomiting: 'उल्टी', 'Body pain': 'दर्द',
    BCG: 'बीसीजी', OPV: 'ओपीवी', IPV: 'आईपीवी', Pentavalent: 'पेंटावेलेंट', 'Measles (MR)': 'खसरा (एमआर)', 'Hepatitis B': 'हेपेटाइटिस बी', DPT: 'डीपीटी', Rotavirus: 'रोटावायरस', TT: 'टीटी',
    Breastfeeding: 'स्तनपान', Formula: 'फॉर्मूला', Mixed: 'मिश्रित',
  },
  mr: {
    Iron: 'आयरन', IFA: 'आयएफए', Calcium: 'कॅल्शियम', 'Folic acid': 'फॉलिक ॲसिड', ORS: 'ओआरएस', Paracetamol: 'पॅरासिटामोल', Zinc: 'झिंक',
    Fever: 'ताप', Cough: 'खोकला', Cold: 'सर्दी', Diarrhoea: 'जुलाब', Vomiting: 'उलटी', 'Body pain': 'अंगदुखी',
    BCG: 'बीसीजी', OPV: 'ओपीव्ही', IPV: 'आयपीव्ही', Pentavalent: 'पेंटाव्हॅलेंट', 'Measles (MR)': 'गोवर (एमआर)', 'Hepatitis B': 'हिपॅटायटिस बी', DPT: 'डीपीटी', Rotavirus: 'रोटावायरस', TT: 'टीटी',
    Breastfeeding: 'स्तनपान', Formula: 'फॉर्म्युला', Mixed: 'मिश्र',
  },
}

/** Localise an extracted value such as "Iron + Calcium" into Devanagari. */
export function devValue(lang: Lang, value: unknown): string {
  const s = String(value ?? '')
  const join = lang === 'hi' ? ' और ' : ' आणि '
  return s.split(' + ').map(part => VALUES[lang][part] ?? part).join(join)
}
