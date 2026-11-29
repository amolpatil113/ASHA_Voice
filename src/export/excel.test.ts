import { describe, expect, it } from 'vitest'
import * as XLSX from 'xlsx'
import { buildRecordsWorkbook } from './excel'
import type { RecordItem } from '../storage/db'

describe('Excel export', () => {
  it('includes all record metadata and field values in a valid workbook', () => {
    const record: RecordItem = {
      id: 'record-1',
      timestamp: Date.UTC(2026, 10, 29, 10, 30),
      category: 'antenatal',
      transcript: 'Sunita, 8 months',
      fields: { name: 'Sunita Devi', months: 8, bp: '150/100', medicines: 'Iron', nextVisit: '2 weeks' },
      referral: true,
      status: 'pending',
      dueDate: '2026-12-13',
      demo: false,
    }

    const workbook = buildRecordsWorkbook([record])
    const sheet = workbook.Sheets.Records
    const rows = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(sheet, { header: 1 })

    expect(rows[0]).toEqual(expect.arrayContaining([
      'Record ID', 'Saved At', 'Category', 'Transcript', 'Referral Required',
      'Sync Status', 'Due Date', 'Demo Record', 'Name', 'Pregnancy months',
      'BP', 'Medicines', 'Next visit',
    ]))
    expect(rows).toHaveLength(2)
    expect(rows[1]).toEqual(expect.arrayContaining([
      'record-1', 'antenatal', 'Sunita, 8 months', true, 'pending', 'Sunita Devi', 8, '150/100', 'Iron', '2 weeks',
    ]))

    const reopened = XLSX.read(XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }), { type: 'array' })
    expect(reopened.SheetNames).toContain('Records')
  })
})
