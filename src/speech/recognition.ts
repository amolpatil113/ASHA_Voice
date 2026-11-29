import type { Lang } from '../i18n/strings'

export type ListenResult =
  | { ok: true; transcript: string; confidence: number }
  | { ok: false; reason: 'silence' | 'denied' | 'unsupported' | 'network' | 'aborted' | 'error' }

const LOCALE: Record<Lang, string> = { hi: 'hi-IN', mr: 'mr-IN' }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Ctor = (): any => typeof window === 'undefined' ? null : (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
export const recognitionSupported = () => !!Ctor()

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let current: any = null
export function stopListening() { try { current?.abort() } catch { /* ignore */ } current = null }

/** One utterance. Resolves with a transcript + confidence, or a failure reason (including 5s silence). */
export function listen(lang: Lang, silenceMs = 5000): Promise<ListenResult> {
  const C = Ctor()
  if (!C) return Promise.resolve({ ok: false, reason: 'unsupported' })
  stopListening()
  return new Promise(resolve => {
    const r = new C()
    current = r
    r.lang = LOCALE[lang]
    r.interimResults = false
    r.maxAlternatives = 1
    r.continuous = false
    let settled = false
    const finish = (res: ListenResult) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (current === r) current = null
      resolve(res)
    }
    const timer = setTimeout(() => { try { r.stop() } catch { /* ignore */ } finish({ ok: false, reason: 'silence' }) }, silenceMs)
    r.onresult = (e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => {
      const alt = e.results[0][0]
      // Some engines report 0 when confidence is unknown. Treat as fully confident rather than always failing.
      finish({ ok: true, transcript: alt.transcript, confidence: alt.confidence > 0 ? alt.confidence : 1 })
    }
    r.onerror = (e: { error: string }) => {
      const m: Record<string, ListenResult> = {
        'not-allowed': { ok: false, reason: 'denied' }, 'service-not-allowed': { ok: false, reason: 'denied' },
        'no-speech': { ok: false, reason: 'silence' }, network: { ok: false, reason: 'network' }, aborted: { ok: false, reason: 'aborted' },
      }
      finish(m[e.error] ?? { ok: false, reason: 'error' })
    }
    r.onend = () => finish({ ok: false, reason: 'silence' })
    try { r.start() } catch { finish({ ok: false, reason: 'error' }) }
  })
}
