export type Category = 'antenatal' | 'immunisation' | 'newborn' | 'illness'
export type FieldValue = string | number | null
export type Fields = Record<string, FieldValue>

export interface FieldDef {
  key: string
  label: { en: string; hi: string; mr: string }
  required: boolean
  type: 'text' | 'number' | 'bp' | 'date' | 'choice'
  options?: string[] // tap-to-select fallback
}

export const CATEGORY_LABEL: Record<Category, { en: string; hi: string; mr: string }> = {
  antenatal: { en: 'Antenatal', hi: 'गर्भवती जांच', mr: 'गरोदर तपासणी' },
  immunisation: { en: 'Immunisation', hi: 'टीकाकरण', mr: 'लसीकरण' },
  newborn: { en: 'Newborn', hi: 'नवजात', mr: 'नवजात बालक' },
  illness: { en: 'Illness', hi: 'बीमारी', mr: 'आजार' },
}

export const FORMS: Record<Category, FieldDef[]> = {
  antenatal: [
    { key: 'name', label: { en: 'Name', hi: 'नाम', mr: 'नाव' }, required: true, type: 'text' },
    { key: 'months', label: { en: 'Pregnancy months', hi: 'गर्भ के महीने', mr: 'गर्भावस्थेचे महिने' }, required: true, type: 'choice', options: ['1','2','3','4','5','6','7','8','9'] },
    { key: 'bp', label: { en: 'BP', hi: 'बीपी', mr: 'बीपी' }, required: true, type: 'bp', options: ['110/70','120/80','130/85','140/90','150/100','160/110'] },
    { key: 'medicines', label: { en: 'Medicines', hi: 'दवाइयां', mr: 'औषधे' }, required: true, type: 'choice', options: ['Iron','Calcium','Folic acid','Iron + Calcium'] },
    { key: 'nextVisit', label: { en: 'Next visit', hi: 'अगली जांच', mr: 'पुढची तपासणी' }, required: true, type: 'date', options: ['1 week','2 weeks','4 weeks','1 month'] },
  ],
  immunisation: [
    { key: 'name', label: { en: 'Child name', hi: 'बच्चे का नाम', mr: 'बाळाचे नाव' }, required: true, type: 'text' },
    { key: 'vaccine', label: { en: 'Vaccine', hi: 'टीका', mr: 'लस' }, required: true, type: 'choice', options: ['BCG','OPV','Pentavalent','Measles (MR)','Hepatitis B','TT'] },
    { key: 'date', label: { en: 'Date given', hi: 'तारीख', mr: 'तारीख' }, required: true, type: 'date', options: ['Today','Yesterday'] },
    { key: 'nextDose', label: { en: 'Next dose', hi: 'अगली खुराक', mr: 'पुढचा डोस' }, required: true, type: 'date', options: ['2 weeks','4 weeks','6 weeks','1 month'] },
  ],
  newborn: [
    { key: 'name', label: { en: 'Baby name', hi: 'शिशु का नाम', mr: 'बाळाचे नाव' }, required: true, type: 'text' },
    { key: 'weight', label: { en: 'Weight (kg)', hi: 'वज़न (किलो)', mr: 'वजन (किलो)' }, required: true, type: 'number', options: ['2.0','2.5','3.0','3.5'] },
    { key: 'feeding', label: { en: 'Feeding', hi: 'दूध पिलाना', mr: 'स्तनपान' }, required: true, type: 'choice', options: ['Breastfeeding','Formula','Mixed'] },
    { key: 'nextVisit', label: { en: 'Next visit', hi: 'अगली जांच', mr: 'पुढची तपासणी' }, required: true, type: 'date', options: ['3 days','1 week','2 weeks'] },
  ],
  illness: [
    { key: 'name', label: { en: 'Name', hi: 'नाम', mr: 'नाव' }, required: true, type: 'text' },
    { key: 'symptoms', label: { en: 'Symptoms', hi: 'लक्षण', mr: 'लक्षणे' }, required: true, type: 'choice', options: ['Fever','Cough','Diarrhoea','Vomiting','Fever + Cough'] },
    { key: 'medicine', label: { en: 'Medicine', hi: 'दवाई', mr: 'औषध' }, required: true, type: 'choice', options: ['Paracetamol','ORS','None given'] },
    { key: 'referral', label: { en: 'Referral', hi: 'रेफर', mr: 'संदर्भ' }, required: true, type: 'choice', options: ['Yes','No'] },
  ],
}

export function missingFields(category: Category, fields: Fields): FieldDef[] {
  return FORMS[category].filter(f => f.required && (fields[f.key] === null || fields[f.key] === undefined || fields[f.key] === ''))
}
