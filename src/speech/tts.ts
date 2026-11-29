import type { Lang } from '../i18n/strings'

const LOCALE: Record<Lang, string> = { hi: 'hi-IN', mr: 'mr-IN' }
const FEMALE_HINTS = ['female', 'heera', 'kalpana', 'lekha', 'swara', 'neerja', 'aarti', 'google हिन्दी', 'google hindi', 'google marathi', 'veena']

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

function voices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise(resolve => {
    const v = speechSynthesis.getVoices()
    if (v.length) return resolve(v)
    const t = setTimeout(() => resolve(speechSynthesis.getVoices()), 800)
    speechSynthesis.onvoiceschanged = () => { clearTimeout(t); resolve(speechSynthesis.getVoices()) }
  })
}

export async function pickVoice(lang: Lang): Promise<SpeechSynthesisVoice | null> {
  if (!ttsSupported()) return null
  const all = await voices()
  const want = LOCALE[lang].toLowerCase()
  const match = all.filter(v => v.lang.toLowerCase().replace('_', '-') === want)
  // Marathi voices are rare; fall back to Hindi, which reads Devanagari acceptably.
  const pool = match.length ? match : all.filter(v => v.lang.toLowerCase().startsWith('hi'))
  const female = pool.find(v => FEMALE_HINTS.some(h => v.name.toLowerCase().includes(h)))
  return female ?? pool[0] ?? null
}

export function stopSpeaking() { if (ttsSupported()) speechSynthesis.cancel() }

/** Resolves when speech ends (or after a safety timeout; Chrome sometimes never fires onend). */
export async function speak(text: string, lang: Lang): Promise<void> {
  if (!ttsSupported() || !text) return
  speechSynthesis.cancel()
  const voice = await pickVoice(lang)
  return new Promise(resolve => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = voice?.lang ?? LOCALE[lang]
    if (voice) u.voice = voice
    u.rate = 0.9
    const done = () => { clearTimeout(safety); resolve() }
    const safety = setTimeout(done, Math.min(20000, 1500 + text.length * 110))
    u.onend = done
    u.onerror = done
    speechSynthesis.speak(u)
  })
}
