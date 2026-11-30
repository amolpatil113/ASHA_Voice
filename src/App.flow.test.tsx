// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'

vi.mock('./speech/tts', () => ({ speak: vi.fn(async () => {}), stopSpeaking: vi.fn(), ttsSupported: () => true, pickVoice: async () => null }))
vi.mock('./speech/recognition', () => ({ listen: vi.fn(async () => ({ ok: false, reason: 'aborted' })), stopListening: vi.fn(), recognitionSupported: () => false }))

import App from './App'

const btn = (name: string | RegExp) => screen.getByRole('button', { name })

async function boot(opts: { offline?: boolean; lang?: 'hi' | 'mr' } = {}) {
  localStorage.setItem('asha.lang', opts.lang ?? 'hi')
  localStorage.setItem('asha.tutorial', '1')
  localStorage.setItem('asha.demo', '1')
  if (opts.offline) localStorage.setItem('asha.offline', '1')
  render(<App />)
  await screen.findByText(/Today's follow-ups · 3/)
}

beforeEach(() => { localStorage.clear(); indexedDB = new IDBFactory() })
afterEach(() => cleanup())

describe('acceptance scenario (demo mode, offline toggle on)', () => {
  it('antenatal form, 5 fields, BP alert, haan, saved, Pending Sync', async () => {
    await boot({ offline: true })
    fireEvent.click(btn('Hindi (Roman)'))
    await screen.findByText('150/100')
    expect(screen.getByText('Sunita Devi')).toBeTruthy()
    expect(screen.getByText('8')).toBeTruthy()
    expect(screen.getByText('Iron')).toBeTruthy()
    expect(screen.getByText('2 weeks')).toBeTruthy()
    expect(screen.getAllByText(/BP zyada hai/).length).toBeGreaterThan(0)
    await screen.findByText(/agla checkup 2 hafte baad/)
    fireEvent.click(btn('"haan"'))
    await screen.findByText('Pending Sync')
    expect(screen.getAllByText(/Save ho gaya/).length).toBeGreaterThan(0)
    fireEvent.click(btn(/OK/))
    await screen.findByText('Pending sync: 1')
  })
})

describe('simulated sync', () => {
  it('flips pending to synced when online', async () => {
    await boot()
    fireEvent.click(btn('Hindi (Roman)'))
    await screen.findByText(/agla checkup 2 hafte baad/)
    fireEvent.click(btn('"haan"'))
    await screen.findByText(/Synced \(simulated\)|Pending Sync/)
    fireEvent.click(btn(/OK/))
    await waitFor(() => expect(screen.getByText('Pending sync: 0')).toBeTruthy(), { timeout: 4000 })
  })
})

describe('Marathi and Devanagari presets', () => {
  it('Marathi preset fills antenatal and reads back in Marathi', async () => {
    await boot({ lang: 'mr' })
    fireEvent.click(btn('Marathi'))
    await screen.findByText(/pudhchi tapasani 2 aathvadyanni\. Barobar aahe ka\?/)
    expect(screen.getByText('150/100')).toBeTruthy()
  })
  it('Devanagari preset fills antenatal', async () => {
    await boot()
    fireEvent.click(btn('Devanagari'))
    await screen.findByText('150/100')
    expect(screen.getByText('Iron')).toBeTruthy()
    expect(screen.getByText('8')).toBeTruthy()
  })
})

describe('missing field and tap fallback', () => {
  it('asks only the missing field, accepts a tap, then reads back', async () => {
    await boot()
    fireEvent.click(btn('Newborn (missing field)'))
    expect((await screen.findAllByText(/Doodh kaise pilaya/)).length).toBeGreaterThan(0)
    expect(screen.getByText(/Missing/)).toBeTruthy()
    fireEvent.click(btn('Breastfeeding'))
    await screen.findByText(/Sahi hai/)
    expect(screen.getByText('2.8')).toBeTruthy()
  })
})

describe('low confidence', () => {
  it('asks to repeat', async () => {
    await boot()
    fireEvent.click(btn('Noisy (low confidence)'))
    await screen.findByText(/Awaaz saaf nahi aayi, phir boliye/)
  })
})

describe('corrections', () => {
  it('BP correction updates only that field', async () => {
    await boot()
    fireEvent.click(btn('Hindi (Roman)'))
    await screen.findByText(/agla checkup 2 hafte baad/)
    fireEvent.click(btn('"BP 140 by 90"'))
    await screen.findByText('140/90')
    expect(screen.getByText('Sunita Devi')).toBeTruthy()
    expect(screen.getByText('Iron')).toBeTruthy()
  })
  it('form switch keeps extracted data', async () => {
    await boot()
    fireEvent.click(btn('Hindi (Roman)'))
    await screen.findByText(/agla checkup 2 hafte baad/)
    fireEvent.click(btn('"nahi, ye teeka hai"'))
    await screen.findByText('टीकाकरण')
    expect(screen.getByText('Sunita Devi')).toBeTruthy()
  })
  it('date badlo asks for the date again', async () => {
    await boot()
    fireEvent.click(btn('Hindi (Roman)'))
    await screen.findByText(/agla checkup 2 hafte baad/)
    fireEvent.click(btn('"date badlo"'))
    expect((await screen.findAllByText(/Agla checkup kab hai/)).length).toBeGreaterThan(0)
  })
})

describe('unclear name', () => {
  it('shows closest known names when confidence is middling', async () => {
    await boot()
    fireEvent.click(btn('Unclear name'))
    expect((await screen.findAllByText(/Kaun sa naam/)).length).toBeGreaterThan(0)
    expect(btn(/1\. Kavita Devi/)).toBeTruthy()
    fireEvent.click(btn(/1\. Kavita Devi/))
    await screen.findByText(/Sahi hai/)
    expect(screen.getAllByText('Kavita Devi').length).toBeGreaterThan(0)
  })
})

describe('mic unavailable', () => {
  it('shows a clear message and tap controls', async () => {
    await boot()
    expect(screen.getByRole('alert').textContent).toMatch(/browser/i)
  })
})

describe('example placeholders show how to answer', () => {
  it('shows an example for the field being asked (Hindi)', async () => {
    await boot()
    fireEvent.click(btn('Newborn (missing field)'))
    expect((await screen.findAllByText(/Doodh kaise pilaya/)).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Stanpan').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/ऐसे बोलिए/).length).toBeGreaterThan(0)
  })
  it('shows a Marathi example when Marathi is selected', async () => {
    await boot({ lang: 'mr' })
    fireEvent.click(btn('Newborn (missing field)'))
    expect((await screen.findAllByText(/Stanpan kase/)).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Stanpan').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/असे बोला/).length).toBeGreaterThan(0)
  })
  it('dashboard shows an example sentence and four visit types', async () => {
    await boot()
    expect(screen.getByText(/Sunita Devi, 8 mahine pregnant, BP 150 by 100, iron di, do hafte baad/)).toBeTruthy()
    expect(screen.getAllByText('Antenatal').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Immunisation').length).toBeGreaterThan(0)
  })
  it('tapping a visit type starts a guided visit with tap options', async () => {
    await boot()
    fireEvent.click(screen.getAllByText('Newborn')[0].closest('button') as HTMLElement)
    expect((await screen.findAllByText(/Naam kya hai/)).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/ऐसे बोलिए/).length).toBeGreaterThan(0)
  })
})

describe('Marathi translation of what was spoken', () => {
  it('shows the Marathi translation by default and can switch to Hindi', async () => {
    await boot()
    fireEvent.click(btn('Hindi (Roman)'))
    await screen.findByText(/agla checkup 2 hafte baad/)
    const card = await screen.findByLabelText(/Marathi translation/)
    expect(card.textContent).toContain('सुनीता देवी')
    expect(card.textContent).toContain('गरोदर')
    expect(card.textContent).toContain('आयरन')
    expect(card.textContent).toContain('Sunita Devi, 8 mahine pregnant')
    fireEvent.click(screen.getByRole('tab', { name: 'हिंदी' }))
    const hi = await screen.findByLabelText(/Hindi translation/)
    expect(hi.textContent).toContain('गर्भवती')
  })
  it('translation card stays on the saved screen', async () => {
    await boot()
    fireEvent.click(btn('Marathi'))
    await screen.findByText(/Barobar aahe ka|Sahi hai/)
    fireEvent.click(btn('"haan"'))
    await screen.findByRole('status')
    expect((await screen.findByLabelText(/Marathi translation/)).textContent).toContain('बरोबर आहे का?')
  })
  it('step guide moves from Speak to Check to Saved', async () => {
    await boot()
    fireEvent.click(btn('Hindi (Roman)'))
    await screen.findByText(/agla checkup 2 hafte baad/)
    expect(document.querySelector('.step-now')?.textContent).toContain('जाँचिए')
    fireEvent.click(btn('"haan"'))
    await screen.findByRole('status')
    expect(document.querySelector('.step-now')?.textContent).toContain('सेव')
  })
})
