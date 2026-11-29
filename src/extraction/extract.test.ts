import { describe, it, expect } from 'vitest'
import { classify, extractExtraction, extractBP, extractPregnancyMonths, extractDuration } from './extract'
import { parseCommand } from './commands'
import { checkBP, needsReferral } from '../validation/validate'
import { closestNames } from './fuzzy'
import { missingFields } from '../forms/schemas'

describe('classification', () => {
  it('classifies Roman and Devanagari', () => {
    expect(classify('Sunita Devi 8 mahine pregnant')).toBe('antenatal')
    expect(classify('सुनीता देवी गर्भवती है')).toBe('antenatal')
    expect(classify('बच्चे को टीका लगाया')).toBe('immunisation')
    expect(classify('navjaat shishu ka weight')).toBe('newborn')
    expect(classify('Ramesh ko bukhar hai')).toBe('illness')
    expect(classify('सुनीता गरोदर आहे')).toBe('antenatal')
    expect(classify('hello there')).toBeNull()
  })
})

describe('critical acceptance scenario (Roman)', () => {
  const r = extractExtraction('Sunita Devi, 8 mahine pregnant, BP 150 by 100, iron tablets di, next checkup do hafte baad.')
  it('opens antenatal with five fields', () => {
    expect(r.category).toBe('antenatal')
    expect(r.fields).toEqual({ name: 'Sunita Devi', months: 8, bp: '150/100', medicines: 'Iron', nextVisit: '2 weeks' })
    expect(missingFields('antenatal', r.fields)).toHaveLength(0)
  })
  it('flags referral for high BP', () => {
    expect(needsReferral('antenatal', r.fields)).toBe(true)
  })
})

describe('Devanagari and Marathi equivalents', () => {
  it('Hindi Devanagari', () => {
    const r = extractExtraction('सुनीता देवी, आठ महीने गर्भवती, बीपी 150 बाय 100, आयरन की गोली दी, अगला चेकअप दो हफ्ते बाद')
    expect(r.category).toBe('antenatal')
    expect(r.fields.months).toBe(8)
    expect(r.fields.bp).toBe('150/100')
    expect(r.fields.medicines).toBe('Iron')
    expect(r.fields.nextVisit).toBe('2 weeks')
  })
  it('Marathi', () => {
    const r = extractExtraction('Sunita Devi, 8 mahinyanchi garbhavati, BP 150 by 100, iron goli dili, pudhchi tapasani don aathvadyanni')
    expect(r.category).toBe('antenatal')
    expect(r.fields.months).toBe(8)
    expect(r.fields.nextVisit).toBe('2 weeks')
  })
  it('Devanagari digits', () => {
    expect(extractBP('बीपी १५० बाय १००')).toEqual({ sys: 150, dia: 100 })
  })
})

describe('number words and BP formats', () => {
  it('parses number words', () => {
    expect(extractPregnancyMonths('aath mahine pregnant')).toBe(8)
    expect(extractDuration('teen din baad')?.days).toBe(3)
    expect(extractDuration('don aathvade')?.days).toBe(14)
  })
  it('parses BP variants', () => {
    expect(extractBP('BP 150/100')).toEqual({ sys: 150, dia: 100 })
    expect(extractBP('bp 120 80')).toEqual({ sys: 120, dia: 80 })
    expect(extractBP('no reading')).toBeNull()
  })
  it('never invents missing values', () => {
    const r = extractExtraction('Sunita Devi pregnant')
    expect(r.fields.bp).toBeNull()
    expect(missingFields('antenatal', r.fields).map(f => f.key)).toEqual(['months', 'bp', 'medicines', 'nextVisit'])
  })
})

describe('other forms', () => {
  it('immunisation', () => {
    const r = extractExtraction('Aarav ko BCG teeka aaj diya, agli dose 6 hafte baad')
    expect(r.category).toBe('immunisation')
    expect(r.fields).toMatchObject({ name: 'Aarav', vaccine: 'BCG', date: 'Today', nextDose: '6 weeks' })
  })
  it('newborn', () => {
    const r = extractExtraction('Baby of Meena newborn 2.8 kg stanpan chal raha hai, next visit 1 hafte baad')
    expect(r.category).toBe('newborn')
    expect(r.fields.weight).toBe(2.8)
    expect(r.fields.feeding).toBe('Breastfeeding')
    expect(r.fields.nextVisit).toBe('1 week')
  })
  it('illness with referral', () => {
    const r = extractExtraction('Ramesh ko bukhar aur khansi hai, paracetamol di, hospital refer kiya')
    expect(r.category).toBe('illness')
    expect(r.fields.symptoms).toBe('Fever + Cough')
    expect(r.fields.medicine).toBe('Paracetamol')
    expect(r.fields.referral).toBe('Yes')
    expect(needsReferral('illness', r.fields)).toBe(true)
  })
})

describe('validation', () => {
  it('flags thresholds', () => {
    expect(checkBP(140, 80).high).toBe(true)
    expect(checkBP(120, 90).high).toBe(true)
    expect(checkBP(139, 89).high).toBe(false)
  })
  it('flags implausible values', () => {
    expect(checkBP(15, 10).plausible).toBe(false)
    expect(checkBP(150, 100).plausible).toBe(true)
  })
})

describe('commands', () => {
  it('yes/no in both languages', () => {
    expect(parseCommand('haan').type).toBe('yes')
    expect(parseCommand('हो').type).toBe('yes')
    expect(parseCommand('nahi').type).toBe('no')
    expect(parseCommand('नको').type).toBe('no')
  })
  it('date change and field corrections', () => {
    expect(parseCommand('date badlo').type).toBe('change_date')
    expect(parseCommand('BP 140 by 90')).toEqual({ type: 'correct_bp', bp: '140/90' })
  })
  it('switches form', () => {
    expect(parseCommand('nahi, ye teeka hai')).toEqual({ type: 'switch_form', category: 'immunisation' })
  })
  it('ordinals for name choice', () => {
    expect(parseCommand('doosra')).toEqual({ type: 'ordinal', n: 2 })
    expect(parseCommand('teesra')).toEqual({ type: 'ordinal', n: 3 })
  })
})

describe('fuzzy names', () => {
  it('returns three closest', () => {
    expect(closestNames('Sunitha', ['Sunita Devi', 'Anita', 'Sunita', 'Ramesh'], 3)[0]).toBe('Sunita')
  })
})

describe('negated referral', () => {
  it('does not treat "refer nahi kiya" as a referral', () => {
    expect(extractExtraction('Ramesh ko bukhar hai, paracetamol di, refer nahi kiya').fields.referral).toBe('No')
    expect(extractExtraction('Ramesh ko bukhar hai, hospital refer kiya').fields.referral).toBe('Yes')
  })
})
