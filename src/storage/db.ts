import { openDB, type IDBPDatabase } from 'idb'
import type { Category, Fields } from '../forms/schemas'
import { addDaysISO, isoDate, labelToDays } from '../extraction/dates'

export interface RecordItem {
  id: string
  timestamp: number
  category: Category
  transcript: string
  fields: Fields
  referral: boolean
  status: 'pending' | 'synced'
  dueDate: string | null
  demo?: boolean
}

const DB_NAME = 'asha-voice'
let dbp: Promise<IDBPDatabase> | null = null

function db() {
  if (!dbp) dbp = openDB(DB_NAME, 1, { upgrade(d) { d.createObjectStore('records', { keyPath: 'id' }) } })
  return dbp
}

export function dueDateFor(category: Category, fields: Fields, now = new Date()): string | null {
  const label = category === 'immunisation' ? fields.nextDose : fields.nextVisit
  const days = labelToDays(label)
  return days === null ? null : addDaysISO(now, days)
}

export async function saveRecord(r: RecordItem): Promise<void> { await (await db()).put('records', r) }

export async function listRecords(): Promise<RecordItem[]> {
  const all = (await (await db()).getAll('records')) as RecordItem[]
  return all.sort((a, b) => b.timestamp - a.timestamp)
}

/** SIMULATED sync: there is no backend. Flips pending -> synced locally. */
export async function simulateSync(): Promise<number> {
  const d = await db()
  const all = (await d.getAll('records')) as RecordItem[]
  const pending = all.filter(r => r.status === 'pending')
  for (const r of pending) await d.put('records', { ...r, status: 'synced' })
  return pending.length
}

export function followUpsFor(records: RecordItem[], todayISO: string): RecordItem[] {
  return records.filter(r => r.dueDate !== null && r.dueDate <= todayISO)
}

export async function seedDemoIfNeeded(): Promise<void> {
  if (localStorage.getItem('asha.seeded')) return
  const today = isoDate(new Date())
  const now = Date.now()
  const seeds: Array<[string, Category, Fields]> = [
    ['Meena Bai', 'antenatal', { name: 'Meena Bai', months: 6, bp: '120/80', medicines: 'Iron', nextVisit: 'Today' }],
    ['Baby Aarav', 'immunisation', { name: 'Baby Aarav', vaccine: 'OPV', date: 'Yesterday', nextDose: 'Today' }],
    ['Kavita Devi', 'newborn', { name: 'Kavita Devi', weight: 2.9, feeding: 'Breastfeeding', nextVisit: 'Today' }],
  ]
  for (const [i, [, category, fields]] of seeds.entries()) {
    await saveRecord({
      id: `demo-${i}`, timestamp: now - (i + 1) * 3600_000, category, transcript: '(demo record)', fields,
      referral: false, status: 'synced', dueDate: today, demo: true,
    })
  }
  localStorage.setItem('asha.seeded', '1')
}
