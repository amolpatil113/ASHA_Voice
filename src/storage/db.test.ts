import { describe, it, expect } from 'vitest'
import { followUpsFor, dueDateFor, type RecordItem } from './db'
import { labelToDays, addDaysISO } from '../extraction/dates'
import { parseField, correctionFields } from '../extraction/field'

const rec = (due: string | null): RecordItem => ({
  id: String(Math.random()), timestamp: 0, category: 'antenatal', transcript: '', fields: {}, referral: false, status: 'pending', dueDate: due,
})

describe('follow-ups', () => {
  it('counts due today and overdue only', () => {
    expect(followUpsFor([rec('2026-11-29'), rec('2026-11-20'), rec('2026-12-05'), rec(null)], '2026-11-29')).toHaveLength(2)
  })
  it('computes due dates from labels', () => {
    expect(labelToDays('2 weeks')).toBe(14)
    expect(labelToDays('tomorrow')).toBe(1)
    expect(labelToDays('1 month')).toBe(30)
    expect(dueDateFor('antenatal', { nextVisit: '2 weeks' }, new Date(2026, 10, 29))).toBe('2026-12-13')
    expect(dueDateFor('immunisation', { nextDose: '6 weeks' }, new Date(2026, 10, 29))).toBe('2027-01-10')
    expect(addDaysISO(new Date(2026, 11, 30), 3)).toBe('2027-01-02')
  })
})

describe('single-field parsing', () => {
  it('parses answers per field', () => {
    expect(parseField('bp', 'antenatal', 'BP 140 by 90')).toBe('140/90')
    expect(parseField('months', 'antenatal', 'aath')).toBe(8)
    expect(parseField('nextVisit', 'antenatal', 'do hafte baad')).toBe('2 weeks')
    expect(parseField('medicines', 'antenatal', 'iron aur calcium')).toBe('Iron + Calcium')
    expect(parseField('weight', 'newborn', '2.8')).toBe(2.8)
    expect(parseField('referral', 'illness', 'haan')).toBe('Yes')
    expect(parseField('bp', 'antenatal', 'mujhe pata nahi')).toBeNull()
  })
  it('corrections never overwrite the name', () => {
    expect(correctionFields('antenatal', 'BP 140 by 90')).toEqual({ bp: '140/90' })
    expect(correctionFields('antenatal', 'date badlo')).toEqual({})
  })
})
