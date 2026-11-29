import type { FieldDef, FieldValue } from '../forms/schemas'
import type { Lang, Phrase } from '../i18n/strings'
import type { RecordItem } from '../storage/db'
import { CATEGORY_LABEL } from '../forms/schemas'

export function MicButton({ listening, onClick, label, listeningLabel }: { listening: boolean; onClick: () => void; label: string; listeningLabel: string }) {
  return (
    <button className={`mic ${listening ? 'mic-on' : ''}`} onClick={onClick} aria-pressed={listening} aria-label={listening ? listeningLabel : label}>
      <svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true" fill="currentColor">
        <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z" />
      </svg>
      <span>{listening ? listeningLabel : label}</span>
    </button>
  )
}

export function Said({ phrase, heard }: { phrase: Phrase | null; heard: string }) {
  return (
    <div className="said" aria-live="polite">
      {phrase && <p className="bubble app"><b>ASHA Voice:</b> {phrase.show}</p>}
      {heard && <p className="bubble you"><b>You:</b> {heard}</p>}
    </div>
  )
}

export function FieldRow({ def, value, lang, onEdit }: { def: FieldDef; value: FieldValue; lang: Lang; onEdit: () => void }) {
  const missing = value === null || value === undefined || value === ''
  return (
    <button className={`row ${missing ? 'row-missing' : ''}`} onClick={onEdit}>
      <span className="row-label">{def.label[lang]}</span>
      <span className="row-value">{missing ? 'Missing / छूटा' : String(value)}</span>
    </button>
  )
}

export function TapOptions({ options, onPick, extra }: { options: string[]; onPick: (v: string) => void; extra?: React.ReactNode }) {
  return (
    <div className="tap">
      {options.map(o => <button key={o} className="chip" onClick={() => onPick(o)}>{o}</button>)}
      {extra}
    </div>
  )
}

export function RecordList({ records, lang, title }: { records: RecordItem[]; lang: Lang; title: string }) {
  if (!records.length) return null
  return (
    <section>
      <h2>{title}</h2>
      <ul className="records">
        {records.map(r => (
          <li key={r.id} className="rec">
            <span className={`dot ${r.status === 'synced' ? 'dot-green' : 'dot-grey'}`} aria-label={r.status === 'synced' ? 'synced' : 'pending sync'} />
            <span className="rec-main">
              <b>{String(r.fields.name ?? '?')}</b>
              <small>{CATEGORY_LABEL[r.category][lang]}{r.dueDate ? ` · due ${r.dueDate}` : ''}{r.demo ? ' · demo' : ''}</small>
            </span>
            {r.referral && <span className="tag-ref">Refer</span>}
            <span className="rec-status">{r.status === 'synced' ? 'Synced' : 'Pending'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Example({ label, text }: { label: string; text: string }) {
  return (
    <div className="example">
      <span className="example-label">🎤 {label}:</span>
      <q className="example-text">{text}</q>
    </div>
  )
}

export function Steps({ step, labels }: { step: 1 | 2 | 3; labels: [string, string, string] }) {
  return (
    <ol className="steps" aria-label="progress">
      {labels.map((l, i) => (
        <li key={l} className={`step ${step === i + 1 ? 'step-now' : step > i + 1 ? 'step-done' : ''}`} aria-current={step === i + 1 ? 'step' : undefined}>
          <span className="step-n">{step > i + 1 ? '✓' : i + 1}</span>{l}
        </li>
      ))}
    </ol>
  )
}

export function TranslationCard({ title, youSaid, said, text, trLang, onTr }: {
  title: string; youSaid: string; said: string; text: string; trLang: Lang; onTr: (l: Lang) => void
}) {
  return (
    <section className="xlate" aria-label={title}>
      <div className="xlate-head">
        <h3>{title}</h3>
        <div className="xlate-tabs" role="tablist">
          <button role="tab" aria-selected={trLang === 'mr'} className={trLang === 'mr' ? 'tab on' : 'tab'} onClick={() => onTr('mr')}>मराठी</button>
          <button role="tab" aria-selected={trLang === 'hi'} className={trLang === 'hi' ? 'tab on' : 'tab'} onClick={() => onTr('hi')}>हिंदी</button>
        </div>
      </div>
      {said && <p className="xlate-said"><b>{youSaid}:</b> {said}</p>}
      <p className="xlate-text" lang={trLang}>{text}</p>
    </section>
  )
}
