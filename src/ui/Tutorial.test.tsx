// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

vi.mock('../speech/tts', () => ({ speak: vi.fn(async () => {}), stopSpeaking: vi.fn(), ttsSupported: () => true, pickVoice: async () => null }))
vi.mock('../speech/recognition', () => ({ listen: vi.fn(async () => ({ ok: false, reason: 'aborted' })), stopListening: vi.fn(), recognitionSupported: () => false }))

import App from '../App'

const nextButton = () => screen.getByRole('button', { name: /Next/ })

async function chooseLanguage(lang: 'hi' | 'mr' = 'hi') {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: lang === 'hi' ? /हिंदी · Hindi/ : /मराठी · Marathi/ }))
  return screen.findByRole('dialog')
}

beforeEach(() => {
  localStorage.clear()
  indexedDB = new IDBFactory()
})
afterEach(() => cleanup())

describe('first-launch tutorial', () => {
  it('shows after the user picks a language for the first time', async () => {
    await chooseLanguage()
    expect(screen.getByRole('heading', { name: 'स्वागत है' })).toBeTruthy()
    expect(localStorage.getItem('asha.tutorial')).toBeNull()
  })

  it('moves forward and back, and Skip closes and records completion', async () => {
    await chooseLanguage()
    fireEvent.click(nextButton())
    expect(screen.getByRole('heading', { name: 'बोलकर जानकारी दें' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Back/ }))
    expect(screen.getByRole('heading', { name: 'स्वागत है' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Skip/ }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(localStorage.getItem('asha.tutorial')).toBe('1')
  })

  it('marks completion on the final Start button', async () => {
    await chooseLanguage()
    for (let step = 0; step < 5; step++) fireEvent.click(nextButton())
    expect(screen.getByRole('heading', { name: 'आवाज़ न चले तो' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Start/ }))
    expect(localStorage.getItem('asha.tutorial')).toBe('1')
  })

  it('does not show again on reload after completion', async () => {
    localStorage.setItem('asha.lang', 'hi')
    localStorage.setItem('asha.tutorial', '1')
    render(<App />)
    expect(await screen.findByText(/Today's follow-ups · 3/)).toBeTruthy()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('can be replayed from Settings', async () => {
    localStorage.setItem('asha.lang', 'hi')
    localStorage.setItem('asha.tutorial', '1')
    render(<App />)
    await screen.findByText(/Today's follow-ups · 3/)
    fireEvent.click(screen.getByText('सेटिंग · Settings'))
    fireEvent.click(screen.getByRole('button', { name: 'How to use / कैसे इस्तेमाल करें / कसे वापरावे' }))
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'स्वागत है' })).toBeTruthy()
  })

  it('shows Hindi and Marathi tutorial text in the selected language', async () => {
    await chooseLanguage('mr')
    expect(screen.getByRole('heading', { name: 'स्वागत आहे' })).toBeTruthy()
    cleanup()
    localStorage.clear()
    indexedDB = new IDBFactory()
    await chooseLanguage('hi')
    expect(screen.getByRole('heading', { name: 'स्वागत है' })).toBeTruthy()
  })

  it('closes on Escape and marks the tutorial complete', async () => {
    await chooseLanguage()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(localStorage.getItem('asha.tutorial')).toBe('1')
  })
})
