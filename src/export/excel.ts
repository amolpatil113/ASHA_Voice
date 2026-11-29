import * as XLSX from 'xlsx'
import { FORMS, type Category, type FieldDef } from '../forms/schemas'
import type { RecordItem } from '../storage/db'

const BASE_HEADERS = [
  'Record ID',
  'Saved At',
  'Category',
  'Transcript',
  'Referral Required',
  'Sync Status',
  'Due Date',
  'Demo Record',
] as const

function humanizeKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, character => character.toUpperCase())
}

function fieldLabel(category: Category, key: string): string {
  const definition = FORMS[category].find((field: FieldDef) => field.key === key)
  if (definition) return definition.label.en
  return humanizeKey(key)
}

function fieldHeaders(records: RecordItem[]): Array<{ key: string; header: string }> {
  const keys = new Set<string>()
  for (const record of records) {
    for (const key of Object.keys(record.fields)) keys.add(key)
  }
  for (const category of Object.keys(FORMS) as Category[]) {
    for (const field of FORMS[category]) keys.add(field.key)
  }

  return Array.from(keys).map(key => ({
    key,
    header: records
      .map(record => fieldLabel(record.category, key))
      .find(label => label !== humanizeKey(key)) ?? humanizeKey(key),
  }))
}

function excelDate(value: number | string | null): Date | string | null {
  if (value === null) return null
  if (typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value)
  return Number.isNaN(date.getTime()) ? value : date
}

export function buildRecordsWorkbook(records: RecordItem[]): XLSX.WorkBook {
  const fields = fieldHeaders(records)
  const headers = [...BASE_HEADERS, ...fields.map(field => field.header)]
  const rows = records.map(record => {
    const row: Record<string, string | number | boolean | Date | null> = {
      'Record ID': record.id,
      'Saved At': excelDate(record.timestamp),
      'Category': record.category,
      'Transcript': record.transcript,
      'Referral Required': record.referral,
      'Sync Status': record.status,
      'Due Date': excelDate(record.dueDate),
      'Demo Record': record.demo ?? false,
    }
    for (const field of fields) {
      const value = record.fields[field.key]
      row[field.header] = value === undefined ? null : value
    }
    return headers.map(header => row[header] ?? null)
  })

  const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
  sheet['!cols'] = headers.map(header => ({ wch: Math.min(Math.max(header.length + 2, 12), 36) }))
  sheet['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: records.length, c: headers.length - 1 } }) }

  const savedAtIndex = headers.indexOf('Saved At')
  const dueDateIndex = headers.indexOf('Due Date')
  for (let rowIndex = 1; rowIndex <= records.length; rowIndex++) {
    if (savedAtIndex >= 0) {
      const cell = sheet[XLSX.utils.encode_cell({ r: rowIndex, c: savedAtIndex })]
      if (cell?.t === 'd') cell.z = 'yyyy-mm-dd hh:mm:ss'
    }
    if (dueDateIndex >= 0) {
      const cell = sheet[XLSX.utils.encode_cell({ r: rowIndex, c: dueDateIndex })]
      if (cell?.t === 'd') cell.z = 'yyyy-mm-dd'
    }
  }

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Records')
  workbook.Workbook = { Sheets: [], Names: [] }
  return workbook
}

export function downloadRecordsExcel(records: RecordItem[]): void {
  const workbook = buildRecordsWorkbook(records)
  const bytes = XLSX.write(workbook, { bookType: 'xlsx', type: 'array', compression: true })
  const blob = new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const date = new Date()
  const dateStamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
  anchor.href = url
  anchor.download = `ASHA_Voice_Records_${dateStamp}.xlsx`
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
