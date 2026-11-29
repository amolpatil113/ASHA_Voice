import type { Category, Fields } from '../forms/schemas'
import { devValue, translitName } from './translit'

export type Lang = 'hi' | 'mr'
/** show = Roman text on screen, say = Devanagari for the TTS voice. */
export interface Phrase { show: string; say: string }
type Pick = (roman: string, dev: string) => string
const both = (fn: (p: Pick) => string): Phrase => ({ show: fn(r => r), say: fn((_r, d) => d) })
const ph = (show: string, say: string): Phrase => ({ show, say })

export const ASK_LANG = ph('Namaste. Hindi ya Marathi?', 'नमस्ते. हिंदी या मराठी?')

interface Strings {
  prompt: Phrase; noisy: Phrase; silence: Phrase; bpAlert: Phrase; saved: Phrase; noClass: Phrase
  whichField: Phrase; tapNow: Phrase; micDenied: Phrase; unsupported: Phrase; needsInternet: Phrase; pickName: Phrase
  followups: (n: number) => Phrase
  confirmBP: (bp: string) => Phrase
  ask: Record<string, Phrase>
}

export const STR: Record<Lang, Strings> = {
  hi: {
    prompt: ph('Visit ki jaankari boliye.', 'विज़िट की जानकारी बोलिए.'),
    noisy: ph('Awaaz saaf nahi aayi, phir boliye.', 'आवाज़ साफ़ नहीं आई, फिर बोलिए.'),
    silence: ph('Boliye, main sun rahi hoon.', 'बोलिए, मैं सुन रही हूँ.'),
    bpAlert: ph('BP zyada hai. Doctor ke paas bhejiye.', 'बीपी ज़्यादा है. डॉक्टर के पास भेजिए.'),
    saved: ph('Save ho gaya.', 'सेव हो गया.'),
    noClass: ph('Samajh nahi aaya. Visit ka type chuniye.', 'समझ नहीं आया. विज़िट का प्रकार चुनिए.'),
    whichField: ph('Kya badalna hai? Boliye.', 'क्या बदलना है? बोलिए.'),
    tapNow: ph('Neeche se chuniye.', 'नीचे से चुनिए.'),
    micDenied: ph('Mic ki ijazat nahi mili. Neeche se chuniye.', 'माइक की इजाज़त नहीं मिली. नीचे से चुनिए.'),
    unsupported: ph('Is browser mein awaaz nahi chalti. Chrome use kijiye.', 'इस ब्राउज़र में आवाज़ नहीं चलती. क्रोम इस्तेमाल कीजिए.'),
    needsInternet: ph('Awaaz ke liye internet chahiye. Neeche se chuniye.', 'आवाज़ के लिए इंटरनेट चाहिए. नीचे से चुनिए.'),
    pickName: ph('Kaun sa naam? Pehla, doosra ya teesra.', 'कौन सा नाम? पहला, दूसरा या तीसरा.'),
    followups: n => n > 0 ? ph(`Aaj ${n} follow-up hain.`, `आज ${n} फॉलो-अप हैं.`) : ph('Aaj koi follow-up nahi.', 'आज कोई फॉलो-अप नहीं.'),
    confirmBP: bp => ph(`BP ${bp} sahi hai?`, `बीपी ${bp} सही है?`),
    ask: {
      name: ph('Naam kya hai?', 'नाम क्या है?'), months: ph('Kitne mahine?', 'कितने महीने?'), bp: ph('BP kitna tha?', 'बीपी कितना था?'),
      medicines: ph('Kaun si dawai di?', 'कौन सी दवाई दी?'), nextVisit: ph('Agla checkup kab hai?', 'अगला चेकअप कब है?'),
      vaccine: ph('Kaun sa teeka?', 'कौन सा टीका?'), date: ph('Teeka kab diya?', 'टीका कब दिया?'), nextDose: ph('Agli dose kab?', 'अगली डोज़ कब?'),
      weight: ph('Wazan kitna hai?', 'वज़न कितना है?'), feeding: ph('Doodh kaise pilaya?', 'दूध कैसे पिलाया?'),
      symptoms: ph('Kya takleef hai?', 'क्या तकलीफ़ है?'), medicine: ph('Kaun si dawai di?', 'कौन सी दवाई दी?'), referral: ph('Refer kiya?', 'रेफर किया?'),
    },
  },
  mr: {
    prompt: ph('Visit chi mahiti sanga.', 'भेटीची माहिती सांगा.'),
    noisy: ph('Awaaz spasht nahi, punha sanga.', 'आवाज स्पष्ट नाही, पुन्हा सांगा.'),
    silence: ph('Sanga, mi aikat aahe.', 'सांगा, मी ऐकत आहे.'),
    bpAlert: ph('BP jaast aahe. Doctorkade pathva.', 'बीपी जास्त आहे. डॉक्टरकडे पाठवा.'),
    saved: ph('Save zale.', 'सेव्ह झाले.'),
    noClass: ph('Samajle nahi. Visit prakar nivda.', 'समजले नाही. भेटीचा प्रकार निवडा.'),
    whichField: ph('Kay badalaiche aahe? Sanga.', 'काय बदलायचे आहे? सांगा.'),
    tapNow: ph('Khalun nivda.', 'खालून निवडा.'),
    micDenied: ph('Mic chi parvangi nahi. Khalun nivda.', 'माइकची परवानगी नाही. खालून निवडा.'),
    unsupported: ph('Ya browser madhe awaaz chalat nahi. Chrome vapra.', 'या ब्राउझरमध्ये आवाज चालत नाही. क्रोम वापरा.'),
    needsInternet: ph('Awaazasathi internet pahije. Khalun nivda.', 'आवाजासाठी इंटरनेट पाहिजे. खालून निवडा.'),
    pickName: ph('Konte naav? Pahile, dusre kinva tisre.', 'कोणते नाव? पहिले, दुसरे किंवा तिसरे.'),
    followups: n => n > 0 ? ph(`Aaj ${n} follow-up aahet.`, `आज ${n} फॉलो-अप आहेत.`) : ph('Aaj ek hi follow-up nahi.', 'आज एकही फॉलो-अप नाही.'),
    confirmBP: bp => ph(`BP ${bp} barobar aahe ka?`, `बीपी ${bp} बरोबर आहे का?`),
    ask: {
      name: ph('Naav kay aahe?', 'नाव काय आहे?'), months: ph('Kiti mahine?', 'किती महिने?'), bp: ph('BP kiti hota?', 'बीपी किती होता?'),
      medicines: ph('Konte aushadh dile?', 'कोणते औषध दिले?'), nextVisit: ph('Pudhchi tapasani kadhi?', 'पुढची तपासणी कधी?'),
      vaccine: ph('Konti las?', 'कोणती लस?'), date: ph('Las kadhi dili?', 'लस कधी दिली?'), nextDose: ph('Pudhcha dose kadhi?', 'पुढचा डोस कधी?'),
      weight: ph('Vajan kiti?', 'वजन किती?'), feeding: ph('Stanpan kase?', 'स्तनपान कसे?'),
      symptoms: ph('Kay tras aahe?', 'काय त्रास आहे?'), medicine: ph('Konte aushadh dile?', 'कोणते औषध दिले?'), referral: ph('Refer kele ka?', 'रेफर केले का?'),
    },
  },
}

export const UI = {
  mic: { en: 'Tap to speak', hi: 'बोलने के लिए दबाएँ', mr: 'बोलण्यासाठी दाबा' },
  listening: { en: 'Listening...', hi: 'सुन रही हूँ...', mr: 'ऐकत आहे...' },
  yes: { en: 'Yes', hi: 'हाँ', mr: 'हो' },
  no: { en: 'No', hi: 'नहीं', mr: 'नको' },
  cancel: { en: 'Cancel', hi: 'रद्द करें', mr: 'रद्द करा' },
  ok: { en: 'OK', hi: 'ठीक है', mr: 'ठीक आहे' },
  startVisit: { en: 'Start a visit', hi: 'विज़िट शुरू करें', mr: 'भेट सुरू करा' },
  sayLike: { en: 'Say it like this', hi: 'ऐसे बोलिए', mr: 'असे बोला' },
  orTap: { en: 'Or tap a visit type', hi: 'या विज़िट का प्रकार चुनें', mr: 'किंवा भेटीचा प्रकार निवडा' },
  orChoose: { en: 'Or choose', hi: 'या चुनें', mr: 'किंवा निवडा' },
  listenAgain: { en: 'Hear again', hi: 'फिर सुनें', mr: 'पुन्हा ऐका' },
  followups: { en: "Today's follow-ups", hi: 'आज के फॉलो-अप', mr: 'आजचे फॉलो-अप' },
  recent: { en: 'Recent visits', hi: 'पिछली विज़िट', mr: 'मागील भेटी' },
  settings: { en: 'Settings', hi: 'सेटिंग', mr: 'सेटिंग' },
  step1: { en: 'Speak', hi: 'बोलिए', mr: 'बोला' },
  step2: { en: 'Check', hi: 'जाँचिए', mr: 'तपासा' },
  step3: { en: 'Saved', hi: 'सेव', mr: 'सेव्ह' },
  translation: { en: 'Translation', hi: 'अनुवाद', mr: 'भाषांतर' },
  youSaid: { en: 'You said', hi: 'आपने कहा', mr: 'तुम्ही म्हणालात' },
  tapEdit: { en: 'Tap any row to change it', hi: 'बदलने के लिए किसी भी पंक्ति को दबाएँ', mr: 'बदलण्यासाठी कोणतीही ओळ दाबा' },
}

/** Localised relative duration. Input labels come from extraction ("2 weeks", "tomorrow", "Today"). */
export function localDur(lang: Lang, label: unknown): Phrase {
  const l = String(label ?? '').toLowerCase()
  if (l === 'today') return ph('aaj', 'आज')
  if (l === 'yesterday') return lang === 'hi' ? ph('kal', 'कल') : ph('kal', 'काल')
  if (l === 'tomorrow') return lang === 'hi' ? ph('kal', 'कल') : ph('udya', 'उद्या')
  const m = l.match(/(\d+)\s*(week|day|month)/)
  if (!m) return ph(String(label ?? ''), String(label ?? ''))
  const n = m[1]
  if (lang === 'hi') {
    const u = m[2] === 'week' ? ['hafte', 'हफ्ते'] : m[2] === 'day' ? ['din', 'दिन'] : ['mahine', 'महीने']
    return ph(`${n} ${u[0]} baad`, `${n} ${u[1]} बाद`)
  }
  const u = m[2] === 'week' ? ['aathvadyanni', 'आठवड्यांनी'] : m[2] === 'day' ? ['divsanni', 'दिवसांनी'] : ['mahinyanni', 'महिन्यांनी']
  return ph(`${n} ${u[0]}`, `${n} ${u[1]}`)
}

const bpSay = (bp: unknown, p: Pick) => {
  const m = String(bp ?? '').match(/^(\d+)\/(\d+)$/)
  return m ? `${p('BP', 'बीपी')} ${m[1]} ${p('by', 'बाय')} ${m[2]}` : `${p('BP', 'बीपी')} ${bp}`
}

/** Full readback. The only spoken reply allowed to exceed 15 words. `say` is fully Devanagari (names and values included). */
export function readback(lang: Lang, category: Category, f: Fields): Phrase {
  const hi = lang === 'hi'
  const raw = (k: string) => String(f[k] ?? '')
  return both(p => {
    const nm = p(raw('name'), translitName(raw('name')))
    const val = (k: string) => p(raw(k), devValue(lang, f[k]))
    const dur = (k: string) => { const d = localDur(lang, f[k]); return p(d.show, d.say) }
    const med = (k: string) => raw(k) === 'None given' ? p('koi dawai nahi', hi ? 'कोई दवाई नहीं' : 'औषध नाही') : val(k)
    switch (category) {
      case 'antenatal':
        return hi
          ? `${nm}, ${raw('months')} ${p('mahine ki garbhvati', 'महीने की गर्भवती')}, ${bpSay(f.bp, p)}, ${val('medicines')} ${p('di', 'दी')}, ${p('agla checkup', 'अगला चेकअप')} ${dur('nextVisit')}. ${p('Sahi hai?', 'सही है?')}`
          : `${nm}, ${raw('months')} ${p('mahinyanchi garbhavati', 'महिन्यांची गरोदर')}, ${bpSay(f.bp, p)}, ${val('medicines')} ${p('dili', 'दिली')}, ${p('pudhchi tapasani', 'पुढची तपासणी')} ${dur('nextVisit')}. ${p('Barobar aahe ka?', 'बरोबर आहे का?')}`
      case 'immunisation':
        return hi
          ? `${nm} ${p('ko', 'को')} ${val('vaccine')} ${p('teeka', 'टीका')} ${dur('date')} ${p('diya, agli dose', 'दिया, अगली डोज़')} ${dur('nextDose')}. ${p('Sahi hai?', 'सही है?')}`
          : `${nm} ${p('la', 'ला')} ${val('vaccine')} ${p('las', 'लस')} ${dur('date')} ${p('dili, pudhcha dose', 'दिली, पुढचा डोस')} ${dur('nextDose')}. ${p('Barobar aahe ka?', 'बरोबर आहे का?')}`
      case 'newborn':
        return hi
          ? `${nm}, ${p('nawjaat, wazan', 'नवजात, वज़न')} ${raw('weight')} ${p('kilo', 'किलो')}, ${val('feeding')}, ${p('agla checkup', 'अगला चेकअप')} ${dur('nextVisit')}. ${p('Sahi hai?', 'सही है?')}`
          : `${nm}, ${p('navjaat, vajan', 'नवजात, वजन')} ${raw('weight')} ${p('kilo', 'किलो')}, ${val('feeding')}, ${p('pudhchi tapasani', 'पुढची तपासणी')} ${dur('nextVisit')}. ${p('Barobar aahe ka?', 'बरोबर आहे का?')}`
      case 'illness': {
        const ref = f.referral === 'Yes'
        return hi
          ? `${nm} ${p('ko', 'को')} ${val('symptoms')}, ${med('medicine')} ${p('di', 'दी')}, ${p('refer', 'रेफर')} ${ref ? p('kiya', 'किया') : p('nahi kiya', 'नहीं किया')}. ${p('Sahi hai?', 'सही है?')}`
          : `${nm} ${p('la', 'ला')} ${val('symptoms')}, ${med('medicine')} ${p('dile', 'दिले')}, ${p('refer', 'रेफर')} ${ref ? p('kele', 'केले') : p('kele nahi', 'केले नाही')}. ${p('Barobar aahe ka?', 'बरोबर आहे का?')}`
      }
    }
  })
}

/** Example sentences shown as placeholders so the worker knows HOW to answer. */
export const EXAMPLE_VISIT: Record<Lang, Record<Category, string>> = {
  hi: {
    antenatal: 'Sunita Devi, 8 mahine pregnant, BP 150 by 100, iron di, do hafte baad',
    immunisation: 'Aarav ko BCG teeka aaj diya, agli dose 6 hafte baad',
    newborn: 'Meena ka newborn 2.8 kilo, stanpan, ek hafte baad',
    illness: 'Ramesh ko bukhar, paracetamol di, refer nahi kiya',
  },
  mr: {
    antenatal: 'Sunita Devi, 8 mahinyanchi garbhavati, BP 150 by 100, iron dili, don aathvadyanni',
    immunisation: 'Aarav la BCG las aaj dili, pudhcha dose 6 aathvadyanni',
    newborn: 'Meena che navjaat, 2.8 kilo, stanpan, ek aathvadyanni',
    illness: 'Ramesh la taap, paracetamol dile, refer kele nahi',
  },
}

export const EXAMPLE_FIELD: Record<Lang, Record<string, string>> = {
  hi: { name: 'Sunita Devi', months: '8 mahine', bp: 'BP 150 by 100', medicines: 'Iron ki goli di', nextVisit: 'Do hafte baad', vaccine: 'BCG teeka', date: 'Aaj', nextDose: '6 hafte baad', weight: '2.8 kilo', feeding: 'Stanpan', symptoms: 'Bukhar aur khansi', medicine: 'Paracetamol di', referral: 'Haan ya Nahi' },
  mr: { name: 'Sunita Devi', months: '8 mahine', bp: 'BP 150 by 100', medicines: 'Iron goli dili', nextVisit: 'Don aathvadyanni', vaccine: 'BCG las', date: 'Aaj', nextDose: '6 aathvadyanni', weight: '2.8 kilo', feeding: 'Stanpan', symptoms: 'Taap ani khokla', medicine: 'Paracetamol dile', referral: 'Ho kinva Nako' },
}
export const EXAMPLE_CONFIRM: Record<Lang, string> = { hi: 'Haan  /  Nahi  /  BP 140 by 90  /  Date badlo', mr: 'Ho  /  Nako  /  BP 140 by 90  /  Date badla' }
