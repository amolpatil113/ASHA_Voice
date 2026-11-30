import { useEffect, useRef, useState } from 'react'
import './App.css'
import { CATEGORY_LABEL, FORMS, missingFields, type Category, type FieldValue, type Fields } from './forms/schemas'
import { ASK_LANG, EXAMPLE_CONFIRM, EXAMPLE_FIELD, EXAMPLE_VISIT, STR, UI, readback, type Lang, type Phrase } from './i18n/strings'
import { extractExtraction } from './extraction/extract'
import { parseCommand } from './extraction/commands'
import { correctionFields, parseField } from './extraction/field'
import { closestNames, levenshtein } from './extraction/fuzzy'
import { checkBP, needsReferral, parseBPString } from './validation/validate'
import { isoDate } from './extraction/dates'
import { dueDateFor, followUpsFor, listRecords, saveRecord, seedDemoIfNeeded, simulateSync, type RecordItem } from './storage/db'
import { listen, recognitionSupported, stopListening } from './speech/recognition'
import { speak, stopSpeaking } from './speech/tts'
import { Example, FieldRow, MicButton, RecordList, Said, Steps, TapOptions, TranslationCard } from './ui/components'
import { Tutorial } from './ui/Tutorial'
import { downloadRecordsExcel } from './export/excel'

type Phase = 'idle' | 'asking' | 'confirmBP' | 'confirm' | 'correct' | 'pickName' | 'saved'
interface Session {
  phase: Phase; category: Category | null; fields: Fields; transcript: string
  askKey: string | null; retries: number; tapMode: boolean
  nameChoices: string[]; heardName: string | null; bpConfirmed: boolean; alerted: string | null
}
const blank: Session = { phase: 'idle', category: null, fields: {}, transcript: '', askKey: null, retries: 0, tapMode: false, nameChoices: [], heardName: null, bpConfirmed: false, alerted: null }

type MicBlock = null | 'denied' | 'network' | 'unsupported'
const CONF_MIN = 0.7
const NAME_CONF = 0.85

export const DEMO_PRESETS: Array<{ label: string; text: string; conf: number }> = [
  { label: 'Hindi (Roman)', text: 'Sunita Devi, 8 mahine pregnant, BP 150 by 100, iron tablets di, next checkup do hafte baad.', conf: 0.95 },
  { label: 'Marathi', text: 'Sunita Devi, 8 mahinyanchi garbhavati, BP 150 by 100, iron goli dili, pudhchi tapasani don aathvadyanni', conf: 0.95 },
  { label: 'Devanagari', text: 'सुनीता देवी, आठ महीने गर्भवती, बीपी 150 बाय 100, आयरन की गोली दी, अगला चेकअप दो हफ्ते बाद', conf: 0.95 },
  { label: 'Immunisation', text: 'Aarav ko BCG teeka aaj diya, agli dose 6 hafte baad', conf: 0.95 },
  { label: 'Newborn (missing field)', text: 'Meena ka newborn 2.8 kg, next visit 1 hafte baad', conf: 0.95 },
  { label: 'Noisy (low confidence)', text: 'Sunita Devi pregnant', conf: 0.4 },
  { label: 'Unclear name', text: 'Kavitha Devi ko bukhar hai, paracetamol di, refer nahi kiya', conf: 0.75 },
]
const DEMO_REPLIES = ['haan', 'nahi', 'nahi, ye teeka hai', 'BP 140 by 90', 'date badlo', 'doosra']

const detectLang = (t: string): Lang | null => /marathi|मराठी/i.test(t) ? 'mr' : /hindi|हिंदी|हिन्दी/i.test(t) ? 'hi' : null
const dateKey = (c: Category) => (c === 'immunisation' ? 'nextDose' : 'nextVisit')

export default function App() {
  const [lang, setLangState] = useState<Lang | null>(() => (localStorage.getItem('asha.lang') as Lang | null))
  const [tutorialOpen, setTutorialOpen] = useState(false)
  const [s, setS] = useState<Session>(blank)
  const [records, setRecords] = useState<RecordItem[]>([])
  const [said, setSaid] = useState<Phrase | null>(null)
  const [heard, setHeard] = useState('')
  const [listening, setListening] = useState(false)
  const [micBlock, setMicBlock] = useState<MicBlock>(null)
  const [offlineToggle, setOfflineToggle] = useState(() => localStorage.getItem('asha.offline') === '1')
  const [browserOnline, setBrowserOnline] = useState(navigator.onLine)
  const [demo, setDemo] = useState(() => localStorage.getItem('asha.demo') === '1')
  const [syncing, setSyncing] = useState(false)
  const [trLang, setTrLangState] = useState<Lang>(() => (localStorage.getItem('asha.tr') as Lang | null) ?? 'mr')

  const sRef = useRef<Session>(blank)
  const langRef = useRef<Lang | null>(lang)
  const demoRef = useRef(demo)
  const recordsRef = useRef<RecordItem[]>([])
  const micBlockRef = useRef<MicBlock>(null)
  const runId = useRef(0)
  const silences = useRef(0)
  const announced = useRef(false)

  const online = browserOnline && !offlineToggle
  langRef.current = lang; demoRef.current = demo; recordsRef.current = records

  const update = (p: Partial<Session>) => { sRef.current = { ...sRef.current, ...p }; setS(sRef.current) }
  const setBlock = (b: MicBlock) => { micBlockRef.current = b; setMicBlock(b) }
  const L = () => (langRef.current ?? 'hi') as Lang
  const refresh = async () => setRecords(await listRecords())

  const say = async (p: Phrase) => { setSaid(p); await speak(p.say, L()) }

  useEffect(() => {
    seedDemoIfNeeded().then(refresh)
    if (!recognitionSupported()) setBlock('unsupported')
    const on = () => setBrowserOnline(true), off = () => setBrowserOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  // SIMULATED sync: no backend exists. Pending records flip to synced when we are "online".
  const pending = records.filter(r => r.status === 'pending').length
  useEffect(() => {
    if (!online || pending === 0) return
    const t = setTimeout(async () => { setSyncing(true); await simulateSync(); await refresh(); setSyncing(false) }, 1500)
    return () => clearTimeout(t)
  }, [online, pending])

  // ---------- conversation ----------
  const abortAll = () => { runId.current++; stopListening(); stopSpeaking(); setListening(false) }

  const listenTurn = async (id: number) => {
    const S = sRef.current
    if (demoRef.current || micBlockRef.current || S.tapMode || id !== runId.current) return
    if (!recognitionSupported()) { setBlock('unsupported'); update({ tapMode: true }); return }
    setListening(true)
    const res = await listen(L())
    setListening(false)
    if (id !== runId.current) return
    if (res.ok) { await handleUtterance(res.transcript, res.confidence, id); return }
    if (res.reason === 'aborted') return
    if (res.reason === 'denied' || res.reason === 'network' || res.reason === 'unsupported') {
      setBlock(res.reason); update({ tapMode: true })
      await say(res.reason === 'denied' ? STR[L()].micDenied : res.reason === 'network' ? STR[L()].needsInternet : STR[L()].unsupported)
      return
    }
    if (res.reason === 'silence') {
      silences.current++
      if (silences.current <= 1) { await say(STR[L()].silence); await listenTurn(id) }
      else { update({ tapMode: true }); await say(STR[L()].tapNow) }
      return
    }
    await retryOrTap(id)
  }

  const retryOrTap = async (id: number) => {
    const S = sRef.current
    if (S.retries < 2) { update({ retries: S.retries + 1 }); await say(STR[L()].noisy); await listenTurn(id) }
    else { update({ tapMode: true }); await say(STR[L()].tapNow) }
  }

  const advance = async (id: number) => {
    if (id !== runId.current) return
    const S = sRef.current
    const cat = S.category
    if (!cat) return
    const miss = missingFields(cat, S.fields)
    if (miss.length) {
      update({ phase: 'asking', askKey: miss[0].key, retries: 0, tapMode: micBlockRef.current !== null })
      await say(STR[L()].ask[miss[0].key]); await listenTurn(id); return
    }
    const bp = parseBPString(S.fields.bp)
    if (bp) {
      const c = checkBP(bp.sys, bp.dia)
      if (!c.plausible && !S.bpConfirmed) {
        update({ phase: 'confirmBP', tapMode: micBlockRef.current !== null })
        await say(STR[L()].confirmBP(String(S.fields.bp))); await listenTurn(id); return
      }
      if (c.high && S.alerted !== String(S.fields.bp)) {
        update({ alerted: String(S.fields.bp) }); await say(STR[L()].bpAlert); if (id !== runId.current) return
      }
    }
    update({ phase: 'confirm', askKey: null, retries: 0, tapMode: micBlockRef.current !== null })
    await say(readback(L(), cat, sRef.current.fields)); await listenTurn(id)
  }

  const startDraft = async (cat: Category, fields: Fields, transcript: string, conf: number, id: number) => {
    update({ ...blank, category: cat, fields, transcript, phase: 'asking', tapMode: micBlockRef.current !== null })
    const heardName = typeof fields.name === 'string' ? fields.name : null
    if (heardName && conf < NAME_CONF) {
      const known = Array.from(new Set(recordsRef.current.map(r => String(r.fields.name ?? '')).filter(Boolean)))
      if (!known.some(k => k.toLowerCase() === heardName.toLowerCase())) {
        const close = closestNames(heardName, known, 3).filter(k => levenshtein(heardName, k) / Math.max(heardName.length, k.length) < 0.45)
        if (close.length) {
          update({ phase: 'pickName', nameChoices: close, heardName })
          await say(STR[L()].pickName); await listenTurn(id); return
        }
      }
    }
    await advance(id)
  }

  const switchForm = async (cat: Category, id: number) => {
    const S = sRef.current
    const ex = extractExtraction(S.transcript, cat)
    const merged: Fields = {}
    for (const def of FORMS[cat]) {
      const old = S.fields[def.key]
      merged[def.key] = old !== null && old !== undefined ? old : ex.fields[def.key] ?? null
    }
    if (merged.nextDose == null && S.fields.nextVisit != null) merged.nextDose = S.fields.nextVisit
    if (merged.nextVisit == null && S.fields.nextDose != null) merged.nextVisit = S.fields.nextDose
    update({ category: cat, fields: merged, bpConfirmed: false, alerted: null })
    await advance(id)
  }

  const setField = (patch: Fields) => {
    const S = sRef.current
    update({ fields: { ...S.fields, ...patch }, bpConfirmed: 'bp' in patch ? false : S.bpConfirmed })
  }

  const handleUtterance = async (text: string, conf: number, id: number) => {
    if (id !== runId.current) return
    const S = sRef.current
    setHeard(text)
    if (conf < CONF_MIN) {
      if (S.phase === 'idle') { await retryOrTap(id); return }
      await retryOrTap(id); return
    }
    silences.current = 0
    const cmd = parseCommand(text)

    if (S.phase === 'idle') {
      const ex = extractExtraction(text)
      if (!ex.category) { update({ tapMode: true }); await say(STR[L()].noClass); return }
      await startDraft(ex.category, ex.fields, text, conf, id); return
    }
    const cat = S.category as Category
    if (S.phase === 'pickName') {
      const n = cmd.type === 'ordinal' ? cmd.n : 0
      if (n >= 1 && n <= S.nameChoices.length) { setField({ name: S.nameChoices[n - 1] }); update({ phase: 'asking' }); await advance(id) }
      else await retryOrTap(id)
      return
    }
    if (S.phase === 'asking' && S.askKey) {
      if (cmd.type === 'switch_form') { await switchForm(cmd.category, id); return }
      const v = parseField(S.askKey, cat, text)
      if (v === null) { await retryOrTap(id); return }
      setField({ [S.askKey]: v }); update({ retries: 0 }); await advance(id); return
    }
    if (S.phase === 'confirmBP') {
      if (cmd.type === 'yes') { update({ bpConfirmed: true }); await advance(id) }
      else if (cmd.type === 'no') { setField({ bp: null }); await advance(id) }
      else if (cmd.type === 'correct_bp') { setField({ bp: cmd.bp }); await advance(id) }
      else await retryOrTap(id)
      return
    }
    // confirm / correct
    switch (cmd.type) {
      case 'yes': if (S.phase === 'confirm') { await save(id) } else { await advance(id) } return
      case 'no': update({ phase: 'correct', retries: 0 }); await say(STR[L()].whichField); await listenTurn(id); return
      case 'change_date': setField({ [dateKey(cat)]: null }); await advance(id); return
      case 'correct_bp': setField({ bp: cmd.bp }); await advance(id); return
      case 'correct_date': setField({ [dateKey(cat)]: cmd.value }); await advance(id); return
      case 'correct_name': setField({ name: cmd.value }); await advance(id); return
      case 'switch_form': await switchForm(cmd.category, id); return
      default: {
        const fix = correctionFields(cat, text)
        if (Object.keys(fix).length) { setField(fix); await advance(id) } else await retryOrTap(id)
      }
    }
  }

  const save = async (id: number) => {
    const S = sRef.current
    if (!S.category) return
    const rec: RecordItem = {
      id: globalThis.crypto?.randomUUID?.() ?? `r-${Date.now()}`, timestamp: Date.now(), category: S.category, transcript: S.transcript,
      fields: S.fields, referral: needsReferral(S.category, S.fields), status: 'pending', dueDate: dueDateFor(S.category, S.fields),
    }
    await saveRecord(rec); await refresh()
    update({ phase: 'saved' })
    await say(STR[L()].saved)
    if (id !== runId.current) return
  }

  // ---------- user actions ----------
  const announce = async () => {
    announced.current = true
    const n = followUpsFor(recordsRef.current, isoDate(new Date())).length
    await say(STR[L()].prompt)
    await say(STR[L()].followups(n))
  }

  const onMic = async () => {
    if (listening) { abortAll(); return }
    abortAll()
    const id = runId.current
    if (!announced.current && sRef.current.phase === 'idle') await announce()
    if (id !== runId.current) return
    update({ tapMode: false })
    if (micBlockRef.current === 'unsupported') { await say(STR[L()].unsupported); return }
    await listenTurn(id)
  }

  const chooseLang = (l: Lang) => {
    localStorage.setItem('asha.lang', l); langRef.current = l; setLangState(l)
    if (localStorage.getItem('asha.tutorial') !== '1') setTutorialOpen(true)
  }

  const onLangMic = async () => {
    if (listening) { stopListening(); setListening(false); return }
    await speak(ASK_LANG.say, 'hi')
    setSaid(ASK_LANG)
    if (!recognitionSupported() || demoRef.current) return
    setListening(true)
    const res = await listen('hi')
    setListening(false)
    if (res.ok) { setHeard(res.transcript); const l = detectLang(res.transcript); if (l) chooseLang(l) }
  }

  const tapCategory = async (c: Category) => { abortAll(); const id = runId.current; setHeard(''); await startDraft(c, {}, '(selected by tap)', 1, id) }
  const tapField = async (key: string, value: string) => {
    abortAll(); const id = runId.current
    const v: FieldValue = key === 'months' || FORMS[sRef.current.category as Category].find(f => f.key === key)?.type === 'number' ? Number(value) : value
    setField({ [key]: v }); update({ retries: 0, tapMode: micBlockRef.current !== null, phase: sRef.current.phase === 'confirm' ? 'confirm' : 'asking' })
    await advance(id)
  }
  const editField = (key: string) => { abortAll(); update({ phase: 'asking', askKey: key, tapMode: true }) }
  const pickName = async (name: string) => { abortAll(); const id = runId.current; setField({ name }); update({ phase: 'asking' }); await advance(id) }
  const answer = async (yes: boolean) => { abortAll(); const id = runId.current; await handleUtterance(yes ? 'haan' : 'nahi', 1, id) }
  const sendDemo = async (text: string, conf: number) => { abortAll(); const id = runId.current; await handleUtterance(text, conf, id) }
  const cancel = () => { abortAll(); update(blank); setSaid(null); setHeard('') }
  const done = () => { cancel() }

  const setTrLang = (l: Lang) => { setTrLangState(l); localStorage.setItem('asha.tr', l) }
  const toggleOffline = () => { const v = !offlineToggle; setOfflineToggle(v); localStorage.setItem('asha.offline', v ? '1' : '0') }
  const toggleDemo = () => { const v = !demo; setDemo(v); demoRef.current = v; localStorage.setItem('asha.demo', v ? '1' : '0') }

  // ---------- render ----------
  const replay = () => { if (said) { stopListening(); setListening(false); void speak(said.say, L()) } }
  const ICON: Record<Category, string> = { antenatal: '🤰', immunisation: '💉', newborn: '👶', illness: '🤒' }

  if (!lang) {
    return (
      <main className="app">
        <header className="top"><h1>ASHA Voice</h1><span className={`pill ${online ? 'pill-green' : 'pill-grey'}`}>{online ? 'Online' : 'Offline'}</span></header>
        <section className="center">
          <p className="bubble app big">{ASK_LANG.show}</p>
          <MicButton listening={listening} onClick={onLangMic} label="Tap and say Hindi or Marathi" listeningLabel={UI.listening.en} />
          <Example label="Say" text="Hindi  /  Marathi" />
          <p className="hint">Or choose / या चुनें / किंवा निवडा:</p>
          <div className="two"><button className="big-btn" onClick={() => chooseLang('hi')}>हिंदी · Hindi</button><button className="big-btn" onClick={() => chooseLang('mr')}>मराठी · Marathi</button></div>
          {heard && <p className="bubble you"><b>You:</b> {heard}</p>}
          {micBlock && <p className="banner">Voice not available here. Use the buttons.</p>}
        </section>
      </main>
    )
  }

  const cat = s.category
  const defs = cat ? FORMS[cat] : []
  const askDef = defs.find(d => d.key === s.askKey)
  const referralHigh = cat ? needsReferral(cat, s.fields) : false
  const known = Array.from(new Set(records.map(r => String(r.fields.name ?? '')).filter(Boolean)))
  const followUps = followUpsFor(records, isoDate(new Date()))
  const inForm = cat !== null
  const complete = !!cat && missingFields(cat, s.fields).length === 0
  const showTranslation = inForm && complete && ['confirm', 'confirmBP', 'correct', 'saved'].includes(s.phase)
  const step: 1 | 2 | 3 = s.phase === 'saved' ? 3 : ['confirm', 'confirmBP', 'correct'].includes(s.phase) ? 2 : 1
  const blockMsg = micBlock === 'denied' ? STR[lang].micDenied : micBlock === 'network' ? STR[lang].needsInternet : micBlock === 'unsupported' ? STR[lang].unsupported : null

  return (
    <main className="app">
      <header className="top">
        <h1>ASHA Voice</h1>
        <div className="top-right">
          <span className="pill">{lang === 'hi' ? 'हिंदी' : 'मराठी'}</span>
          <span className={`pill ${online ? 'pill-green' : 'pill-grey'}`}>{online ? (syncing ? 'Syncing (simulated)' : 'Online') : 'Offline'}</span>
        </div>
      </header>

      {blockMsg && <p className="banner" role="alert">{blockMsg.show}</p>}

      {!inForm && (
        <>
          <section className="center">
            <h2 className="start-title">{UI.startVisit[lang]} · {UI.startVisit.en}</h2>
            <MicButton listening={listening} onClick={onMic} label={UI.mic[lang]} listeningLabel={UI.listening[lang]} />
            <Example label={UI.sayLike[lang]} text={EXAMPLE_VISIT[lang].antenatal} />
            <p className="bubble app">{(said ?? STR[lang].prompt).show}</p>
            {heard && <p className="bubble you"><b>You:</b> {heard}</p>}
            {(s.tapMode || micBlock) && <p className="hint">{STR[lang].noClass.show}</p>}
          </section>

          <section>
            <h2>{UI.orTap[lang]}</h2>
            <div className="cat-grid">
              {(Object.keys(CATEGORY_LABEL) as Category[]).map(c => (
                <button key={c} className="cat" onClick={() => tapCategory(c)}>
                  <span className="cat-icon" aria-hidden="true">{ICON[c]}</span>
                  <b>{CATEGORY_LABEL[c][lang]}</b>
                  <small>{CATEGORY_LABEL[c].en}</small>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2><span className="loc">{UI.followups[lang]}</span> Today's follow-ups · {followUps.length}</h2>
            {followUps.length === 0 ? <p className="hint">No follow-ups due today.</p> : (
              <ul className="records">{followUps.map(r => (
                <li key={r.id} className="rec"><span className="rec-main"><b>{String(r.fields.name ?? '?')}</b><small>{CATEGORY_LABEL[r.category][lang]} · due {r.dueDate}</small></span></li>))}
              </ul>)}
          </section>

          <section className="status">
            <span className="pill pill-grey">Pending sync: {pending}</span>
            <span className="pill pill-green">Saved: {records.length - pending}</span>
          </section>

          <RecordList records={records.slice(0, 6)} lang={lang} title={`${UI.recent[lang]} · ${UI.recent.en}`} />

          <details className="settings">
            <summary>{UI.settings[lang]} · Settings</summary>
            <button className="chip" aria-label="How to use / कैसे इस्तेमाल करें / कसे वापरावे" onClick={() => setTutorialOpen(true)}>How to use / कैसे इस्तेमाल करें / कसे वापरावे</button>
            <label className="switch"><input type="checkbox" checked={offlineToggle} onChange={toggleOffline} /> Offline mode (demo toggle)</label>
            <label className="switch"><input type="checkbox" checked={demo} onChange={toggleDemo} /> Demo mode (preset utterances)</label>
            <button className="chip" onClick={() => { localStorage.removeItem('asha.lang'); setLangState(null) }}>Change language / भाषा बदलें</button>
            <button className="chip" onClick={() => downloadRecordsExcel(records)}>Download Excel (.xlsx)</button>
            <p className="hint">Sync is simulated. There is no backend. Voice recognition usually needs internet in the browser.</p>
          </details>
        </>
      )}

      {inForm && cat && (
        <section className="form">
          <div className="form-head"><h2>{CATEGORY_LABEL[cat][lang]}</h2><button className="link" onClick={cancel}>{UI.cancel[lang]} · {UI.cancel.en}</button></div>
          <Steps step={step} labels={[UI.step1[lang], UI.step2[lang], UI.step3[lang]]} />
          <Said phrase={said} heard={heard} />
          {said && <button className="chip small" onClick={replay}>🔊 {UI.listenAgain[lang]}</button>}
          {referralHigh && s.phase !== 'saved' && <div className="alert" role="alert"><b>⚠ {STR[lang].bpAlert.show}</b></div>}

          {s.phase === 'saved' ? (
            <div className="saved" role="status">
              <b>✓ {STR[lang].saved.show}</b>
              <small>{online ? 'Synced (simulated)' : 'Pending Sync'}</small>
              {referralHigh && <div className="alert"><b>⚠ {STR[lang].bpAlert.show}</b></div>}
              {showTranslation && <TranslationCard title={`${trLang === 'mr' ? 'मराठी भाषांतर' : 'हिंदी अनुवाद'} · ${trLang === 'mr' ? 'Marathi' : 'Hindi'} translation`} youSaid={UI.youSaid[lang]} said={s.transcript.startsWith('(') ? '' : s.transcript} text={readback(trLang, cat, s.fields).say} trLang={trLang} onTr={setTrLang} />}
              <button className="big-btn" onClick={done}>{UI.ok[lang]} · OK</button>
            </div>
          ) : (
            <>
              <div className="rows">
                {defs.map(d => <FieldRow key={d.key} def={d} value={s.fields[d.key] ?? null} lang={lang} onEdit={() => editField(d.key)} />)}
              </div>
              {s.phase === 'confirm' && <p className="hint">{UI.tapEdit[lang]}</p>}

              {s.phase === 'pickName' && (
                <div className="ask-box"><p className="ask-title">{STR[lang].pickName.show}</p>
                  <div className="tap">
                    {s.nameChoices.map((n, i) => <button key={n} className="chip" onClick={() => pickName(n)}>{i + 1}. {n}</button>)}
                    {s.heardName && <button className="chip" onClick={() => pickName(s.heardName as string)}>New: {s.heardName}</button>}
                  </div>
                </div>)}

              {s.phase === 'asking' && askDef && (
                <div className="ask-box">
                  <p className="ask-title">{STR[lang].ask[askDef.key]?.show ?? askDef.label[lang]}</p>
                  <Example label={UI.sayLike[lang]} text={EXAMPLE_FIELD[lang][askDef.key] ?? ''} />
                  <MicButton listening={listening} onClick={onMic} label={UI.mic[lang]} listeningLabel={UI.listening[lang]} />
                  <p className="hint">{UI.orChoose[lang]} · {askDef.label[lang]}</p>
                  {askDef.key === 'name'
                    ? <TapOptions options={known.slice(0, 6)} onPick={v => pickName(v)} />
                    : <TapOptions options={askDef.options ?? []} onPick={v => tapField(askDef.key, v)} />}
                </div>)}

              {(s.phase === 'confirm' || s.phase === 'confirmBP' || s.phase === 'correct') && (
                <div className="ask-box">
                  <Example label={UI.sayLike[lang]} text={s.phase === 'correct' ? STR[lang].whichField.show : EXAMPLE_CONFIRM[lang]} />
                  <div className="two">
                    <button className="big-btn yes" onClick={() => answer(true)}>{UI.yes[lang]} / Yes</button>
                    <button className="big-btn no" onClick={() => answer(false)}>{UI.no[lang]} / No</button>
                  </div>
                  <MicButton listening={listening} onClick={onMic} label={UI.mic[lang]} listeningLabel={UI.listening[lang]} />
                </div>)}

              {showTranslation && <TranslationCard title={`${trLang === 'mr' ? 'मराठी भाषांतर' : 'हिंदी अनुवाद'} · ${trLang === 'mr' ? 'Marathi' : 'Hindi'} translation`} youSaid={UI.youSaid[lang]} said={s.transcript.startsWith('(') ? '' : s.transcript} text={readback(trLang, cat, s.fields).say} trLang={trLang} onTr={setTrLang} />}
            </>
          )}
        </section>
      )}

      {demo && (
        <section className="demo">
          <h2>Demo mode · preset utterances</h2>
          <p className="hint">These go through the same extraction and flow as real speech. The microphone is not used while demo mode is on.</p>
          <div className="tap">{DEMO_PRESETS.map(p => <button key={p.label} className="chip" onClick={() => sendDemo(p.text, p.conf)}>{p.label}</button>)}</div>
          <p className="hint">Replies:</p>
          <div className="tap">{DEMO_REPLIES.map(r => <button key={r} className="chip" onClick={() => sendDemo(r, 0.95)}>"{r}"</button>)}</div>
        </section>
      )}
      {tutorialOpen && <Tutorial lang={lang} onClose={() => { localStorage.setItem('asha.tutorial', '1'); setTutorialOpen(false) }} />}
    </main>
  )
}
