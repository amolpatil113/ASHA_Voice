import { describe, it, expect } from 'vitest'
import { extractBP, extractDuration, extractExtraction, extractPregnancyMonths, extractWeightKg, classify } from './extract'
import { parseField } from './field'
import { missingFields, FORMS, type Category } from '../forms/schemas'
import { EXAMPLE_FIELD, EXAMPLE_VISIT, readback, type Lang } from '../i18n/strings'
import { translitName, devValue } from '../i18n/translit'

describe('spoken number words', () => {
  it('BP in Hindi and Marathi words', () => {
    expect(extractBP('BP ek sau pachas by sau')).toEqual({ sys: 150, dia: 100 })
    expect(extractBP('बीपी एक सौ चालीस बाय नब्बे')).toEqual({ sys: 140, dia: 90 })
    expect(extractBP('blood pressure 130 ऊपर 85')).toEqual({ sys: 130, dia: 85 })
    expect(extractBP('रक्तदाब 120/80')).toEqual({ sys: 120, dia: 80 })
    expect(extractBP('bp sau bees by assi')).toEqual({ sys: 120, dia: 80 })
  })
  it('bigger number words for durations', () => {
    expect(extractDuration('pandrah din baad')?.days).toBe(15)
    expect(extractDuration('चार आठवड्यांनी')?.days).toBe(28)
  })
})

describe('months: pregnancy vs next visit', () => {
  it('ordinal months', () => {
    expect(extractPregnancyMonths('aathva mahina chal raha hai')).toBe(8)
    expect(extractPregnancyMonths('सातवा महिना')).toBe(7)
  })
  it('does not confuse "1 mahine baad" with pregnancy months', () => {
    const r = extractExtraction('Sunita Devi, 8 mahine pregnant, BP 120 by 80, iron di, next checkup 1 mahine baad')
    expect(r.fields.months).toBe(8)
    expect(r.fields.nextVisit).toBe('1 month')
  })
  it('Marathi "after N months"', () => {
    expect(extractDuration('दोन महिन्यांनी')?.label).toBe('2 months')
  })
  it('next week phrases', () => {
    expect(extractDuration('agle hafte aana')?.label).toBe('1 week')
    expect(extractDuration('पुढच्या आठवड्यात')?.label).toBe('1 week')
  })
})

describe('weights', () => {
  it('half and spoken weights', () => {
    expect(extractWeightKg('saade teen kilo')).toBe(3.5)
    expect(extractWeightKg('dhai kilo')).toBe(2.5)
    expect(extractWeightKg('2.9kg')).toBe(2.9)
  })
})

describe('more vocabulary', () => {
  it('classifies colloquial and spelling variants', () => {
    expect(classify('Kavita pet se hai')).toBe('antenatal')
    expect(classify('सीता गरोदर आहे')).toBe('antenatal')
    expect(classify('bacche ko injection lagaya')).toBe('immunisation')
    expect(classify('Geeta ko zukam hai')).toBe('illness')
  })
  it('new symptoms and vaccines', () => {
    expect(extractExtraction('Geeta ko jukam aur dard, ORS di').fields).toMatchObject({ symptoms: 'Cold + Body pain', medicine: 'ORS' })
    expect(extractExtraction('Rohan ko DPT teeka aaj diya, agli dose 4 hafte baad').fields).toMatchObject({ vaccine: 'DPT', date: 'Today', nextDose: '4 weeks' })
  })
})

describe('every example sentence fills its whole form (Hindi and Marathi)', () => {
  for (const lang of ['hi', 'mr'] as Lang[]) {
    for (const cat of ['antenatal', 'immunisation', 'newborn', 'illness'] as Category[]) {
      it(`${lang} ${cat}`, () => {
        const r = extractExtraction(EXAMPLE_VISIT[lang][cat])
        expect(r.category).toBe(cat)
        expect(missingFields(cat, r.fields).map(f => f.key)).toEqual([])
      })
    }
  }
})

describe('every field placeholder parses to a value', () => {
  for (const lang of ['hi', 'mr'] as Lang[]) {
    for (const cat of Object.keys(FORMS) as Category[]) {
      for (const def of FORMS[cat]) {
        if (def.key === 'referral') continue
        it(`${lang} ${cat}.${def.key}`, () => {
          expect(parseField(def.key, cat, EXAMPLE_FIELD[lang][def.key])).not.toBeNull()
        })
      }
    }
  }
  it('referral answers', () => {
    expect(parseField('referral', 'illness', 'Haan')).toBe('Yes')
    expect(parseField('referral', 'illness', 'Ho')).toBe('Yes')
    expect(parseField('referral', 'illness', 'Nako')).toBe('No')
  })
})

describe('Marathi / Hindi translation', () => {
  const f = { name: 'Sunita Devi', months: 8, bp: '150/100', medicines: 'Iron + Calcium', nextVisit: '2 weeks' }
  it('transliterates names', () => {
    expect(translitName('Sunita Devi')).toBe('सुनीता देवी')
    expect(translitName('Ramesh Kumar')).toMatch(/^रमेश /)
    expect(translitName('सुनीता')).toBe('सुनीता')
    expect(translitName('Hemant')).toBe('हेमंत')
  })
  it('localises medicine values', () => {
    expect(devValue('mr', 'Iron + Calcium')).toBe('आयरन आणि कॅल्शियम')
    expect(devValue('hi', 'Iron + Calcium')).toBe('आयरन और कैल्शियम')
  })
  it('Marathi readback is entirely Devanagari for the translation card', () => {
    const t = readback('mr', 'antenatal', f).say
    expect(t).toContain('सुनीता देवी')
    expect(t).toContain('गरोदर')
    expect(t).toContain('आयरन आणि कॅल्शियम')
    expect(t).toContain('बरोबर आहे का?')
    expect(t).not.toMatch(/[A-Za-z]/)
  })
  it('Hindi readback is entirely Devanagari too', () => {
    expect(readback('hi', 'antenatal', f).say).not.toMatch(/[A-Za-z]/)
  })
  it('all four categories translate without Latin letters', () => {
    const cases: Array<[Category, Record<string, string | number>]> = [
      ['immunisation', { name: 'Aarav', vaccine: 'BCG', date: 'Today', nextDose: '6 weeks' }],
      ['newborn', { name: 'Meena', weight: 2.8, feeding: 'Breastfeeding', nextVisit: '1 week' }],
      ['illness', { name: 'Ramesh', symptoms: 'Fever + Cough', medicine: 'Paracetamol', referral: 'No' }],
    ]
    for (const lang of ['hi', 'mr'] as Lang[]) for (const [c, fl] of cases) expect(readback(lang, c, fl).say).not.toMatch(/[A-Za-z]/)
  })
})
