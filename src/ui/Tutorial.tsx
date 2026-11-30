import { useEffect, useRef, useState, type TouchEvent } from 'react'
import type { Lang } from '../i18n/strings'
import { TUTORIAL } from '../i18n/tutorial'
import { speak, stopSpeaking } from '../speech/tts'

interface TutorialProps {
  lang: Lang
  onClose: () => void
}

const LABELS: Record<Lang, { next: string; back: string; skip: string; start: string; hear: string }> = {
  hi: { next: 'अगला · Next', back: 'पीछे · Back', skip: 'छोड़ें · Skip', start: 'शुरू करें · Start', hear: '🔊 सुनें · Hear it' },
  mr: { next: 'पुढे · Next', back: 'मागे · Back', skip: 'वगळा · Skip', start: 'सुरू करा · Start', hear: '🔊 ऐका · Hear it' },
}

export function Tutorial({ lang, onClose }: TutorialProps) {
  const [index, setIndex] = useState(0)
  const dialogRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)
  const step = TUTORIAL[lang][index]
  const labels = LABELS[lang]

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialogRef.current?.focus()
    return () => {
      stopSpeaking()
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])

  const close = () => {
    stopSpeaking()
    onClose()
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    }
  }

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current
    const endX = event.changedTouches[0]?.clientX
    touchStartX.current = null
    if (startX === null || endX === undefined || Math.abs(endX - startX) < 48) return
    if (endX < startX) setIndex(current => Math.min(current + 1, TUTORIAL[lang].length - 1))
    else setIndex(current => Math.max(current - 1, 0))
  }

  return (
    <div className="tutorial-backdrop">
      <div
        ref={dialogRef}
        className="tutorial-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-title"
        aria-describedby="tutorial-body"
        tabIndex={-1}
        lang={lang}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="tutorial-progress" role="group" aria-label={`Step ${index + 1} of ${TUTORIAL[lang].length}`}>
          {TUTORIAL[lang].map((item, dotIndex) => (
            <button
              key={item.englishTitle}
              type="button"
              className={`tutorial-dot ${dotIndex === index ? 'tutorial-dot-current' : ''}`}
              aria-label={`Step ${dotIndex + 1} of ${TUTORIAL[lang].length}`}
              aria-current={dotIndex === index ? 'step' : undefined}
              onClick={() => setIndex(dotIndex)}
            />
          ))}
        </div>
        <div className="tutorial-content">
          <div className="tutorial-illustration" aria-hidden="true">{step.illustration}</div>
          <header className="tutorial-heading">
            <h1 id="tutorial-title">{step.title}</h1>
            <p>{step.englishTitle}</p>
          </header>
          <div id="tutorial-body" className="tutorial-copy">
            {step.lines.map(line => <p key={line}>{line}</p>)}
            {step.example && <p className="tutorial-example">{step.example}</p>}
          </div>
          <button
            type="button"
            className="tutorial-hear"
            aria-label={labels.hear}
            onClick={() => { stopSpeaking(); void speak(step.speech, lang) }}
          >
            {labels.hear}
          </button>
        </div>
        <footer className="tutorial-actions">
          <div className="tutorial-secondary">
            <button type="button" className="tutorial-back" aria-label={labels.back} disabled={index === 0} onClick={() => setIndex(current => Math.max(current - 1, 0))}>
              {labels.back}
            </button>
            <button type="button" className="tutorial-skip" aria-label={labels.skip} onClick={close}>
              {labels.skip}
            </button>
          </div>
          {index === TUTORIAL[lang].length - 1
            ? <button type="button" className="tutorial-next" aria-label={labels.start} onClick={close}>{labels.start}</button>
            : <button type="button" className="tutorial-next" aria-label={labels.next} onClick={() => setIndex(current => Math.min(current + 1, TUTORIAL[lang].length - 1))}>{labels.next}</button>}
        </footer>
      </div>
    </div>
  )
}
