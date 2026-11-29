// Hindi + Marathi vocabulary in Roman and Devanagari. Spelling variants are included on purpose,
// because speech engines and typists spell the same word many ways.
export const NUMBER_WORDS: Record<string, number> = {
  ek: 1, ik: 1, do: 2, don: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5, panch: 5, paach: 5, pach: 5,
  chhe: 6, chhah: 6, chah: 6, cheh: 6, saha: 6, saat: 7, sat: 7, aath: 8, aat: 8, nau: 9, nav: 9,
  das: 10, daha: 10, gyarah: 11, igyarah: 11, aakra: 11, barah: 12, bara: 12, terah: 13, tera: 13, chaudah: 14, chauda: 14,
  pandrah: 15, pandhra: 15, solah: 16, sola: 16, satrah: 17, satra: 17, atharah: 18, athara: 18, unnis: 19, unnees: 19, ekonis: 19,
  bees: 20, vis: 20, tees: 30, tis: 30, chalis: 40, chalees: 40, pachas: 50, pannas: 50, saath: 60, sathh: 60, sattar: 70, sattar_: 70,
  assi: 80, ainshi: 80, nabbe: 90, navvad: 90, sau: 100, shambhar: 100,
  'एक': 1, 'दो': 2, 'दोन': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'पाच': 5,
  'छह': 6, 'छः': 6, 'छे': 6, 'सहा': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'नऊ': 9, 'नव': 9,
  'दस': 10, 'दहा': 10, 'ग्यारह': 11, 'अकरा': 11, 'बारह': 12, 'बारा': 12, 'तेरह': 13, 'तेरा': 13, 'चौदह': 14, 'चौदा': 14,
  'पंद्रह': 15, 'पंधरा': 15, 'सोलह': 16, 'सोळा': 16, 'सत्रह': 17, 'सतरा': 17, 'अठारह': 18, 'अठरा': 18, 'उन्नीस': 19, 'एकोणीस': 19,
  'बीस': 20, 'वीस': 20, 'तीस': 30, 'चालीस': 40, 'चाळीस': 40, 'पचास': 50, 'पन्नास': 50, 'साठ': 60, 'सत्तर': 70,
  'अस्सी': 80, 'ऐंशी': 80, 'नब्बे': 90, 'नव्वद': 90, 'सौ': 100, 'शंभर': 100,
}

export const WEEK_UNITS = ['hafte','hafta','haftey','haphte','hapte','week','weeks','aathvade','aathvadyanni','aathvadya','athvade','aathwade','आठवडे','आठवड्यांनी','आठवड्यात','आठवड्याने','आठवडा','हफ्ते','हफ्ता','हफ़्ते','सप्ताह','हफ्तों']
export const DAY_UNITS = ['din','dino','day','days','divas','divsanni','diwas','दिन','दिनों','दिवस','दिवसांनी','दिवसात']
export const MONTH_UNITS = ['mahine','mahina','mahinye','mahinyanchi','mahinyachi','mahinyanche','mahinyacha','mahinon','month','months','महीने','महीना','महिना','महिने','महिन्यांची','महिन्याची','महिन्यांचे','महिन्याचा','मास']
/** Units that already mean "after N months" in Marathi. */
export const MONTH_LATER_UNITS = ['mahinyanni','mahinyane','महिन्यांनी','महिन्याने']
export const LATER_WORDS = ['baad','bad','बाद','nantar','नंतर','later','after','mein','मध्ये']
export const NEXT_WORDS = ['agle','agla','agli','next','pudhchya','pudhchi','pudhcha','pudhche','अगले','अगला','अगली','पुढच्या','पुढची','पुढचा','पुढचे']
export const ORD_MONTH: Record<string, number> = {
  pehla: 1, pahila: 1, dusra: 2, doosra: 2, dusre: 2, teesra: 3, tisra: 3, chautha: 4, chauthe: 4, paanchva: 5, panchva: 5, pachva: 5,
  chhatha: 6, chhatva: 6, sahava: 6, saatva: 7, satva: 7, aathva: 8, athva: 8, aathwa: 8, nauva: 9, navva: 9, nauwa: 9,
  'पहला': 1, 'दूसरा': 2, 'तीसरा': 3, 'चौथा': 4, 'पांचवा': 5, 'पाँचवा': 5, 'पाचवा': 5, 'छठा': 6, 'सहावा': 6, 'सातवां': 7, 'सातवा': 7,
  'आठवां': 8, 'आठवा': 8, 'नौवां': 9, 'नौवा': 9, 'नववा': 9,
}
export const BP_SEP = ['by', 'upon', 'over', 'upar', 'ऊपर', 'bata', 'बटा', 'var', 'वर']
export const KILO_UNITS = ['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'किलो', 'किग्रा', 'केजी']
export const SAADE_WORDS = ['saade', 'sade', 'saadhe', 'साढ़े', 'साडे', 'साढे']

export const KEYWORDS: Record<string, string[]> = {
  antenatal: ['pregnant','pregnancy','pregnent','prega','garbhvati','garbhavati','garbhwati','garbhawati','garbvati','garbhavti','garbhini','garbh','garodar','garodara','garodarpan','garbhvatee','गर्भवती','गर्भिणी','गर्भ','गरोदर','गरोदरपण','गरोदरपणा','गर्भधारणा','प्रेग्नेंट','प्रेगनेंट','प्रेग्नेंसी','प्रेग्नेन्ट'],
  immunisation: ['teeka','tika','tikaa','teekakaran','tikakaran','vaccine','vaccination','vaccin','immunisation','immunization','lasikaran','las','injection','injaction','टीका','टीके','टिका','टीकाकरण','लस','लसीकरण','वैक्सीन','वॅक्सीन','इंजेक्शन','इंजेक्शन'],
  newborn: ['newborn','new-born','nawjaat','navjaat','navjat','nawjat','nawzat','navzat','shishu','navjaatshishu','नवजात','शिशु','न्यूबॉर्न','नवजातशिशु'],
  illness: ['bukhar','bukhaar','bukar','fever','khansi','khasi','cough','dast','loose','diarrhoea','diarrhea','ulti','vomiting','tap','taap','khokla','jukam','zukam','sardi','dard','dukhne','sick','bimar','bimaar','aajari','ajari','बुखार','ताप','खांसी','खोकला','दस्त','जुलाब','उल्टी','उलटी','जुकाम','सर्दी','दर्द','दुखणे','दुखत','बीमार','आजारी','आजार'],
}
export const MULTIWORD_ANTENATAL = /pet\s+se|पेट\s+से|पोटात\s+बाळ/

export const MEDICINES: Array<{ name: string; words: string[] }> = [
  { name: 'Iron', words: ['iron','ayran','aayran','ayarn','loh','आयरन','आयर्न','आयरण','लोह'] },
  { name: 'IFA', words: ['ifa','आईएफए'] },
  { name: 'Calcium', words: ['calcium','kailshiyam','kalsiyam','calcim','कैल्शियम','कॅल्शियम','कैल्सियम'] },
  { name: 'Folic acid', words: ['folic','folik','फोलिक','फॉलिक'] },
  { name: 'ORS', words: ['ors','ओआरएस','ओ.आर.एस'] },
  { name: 'Paracetamol', words: ['paracetamol','parasetamol','paracetamole','crocin','dolo','पैरासिटामोल','पॅरासिटामोल','पैरासीटामोल','क्रोसिन','डोलो'] },
  { name: 'Zinc', words: ['zinc','jinc','जिंक'] },
]

export const VACCINES: Array<{ name: string; words: string[] }> = [
  { name: 'BCG', words: ['bcg','बीसीजी'] },
  { name: 'OPV', words: ['opv','polio','poliyo','ओपीवी','पोलियो','पोलिओ'] },
  { name: 'IPV', words: ['ipv','आईपीवी'] },
  { name: 'Pentavalent', words: ['pentavalent','penta','पेंटा','पेंटावेलेंट','पेंटाव्हॅलेंट'] },
  { name: 'Measles (MR)', words: ['measles','mr','khasra','gowar','गोवर','खसरा','मीजल्स','मीझल्स'] },
  { name: 'Hepatitis B', words: ['hepatitis','hep','हेपेटाइटिस','हिपॅटायटिस'] },
  { name: 'DPT', words: ['dpt','डीपीटी'] },
  { name: 'Rotavirus', words: ['rota','rotavirus','रोटा','रोटावायरस'] },
  { name: 'TT', words: ['tt','टीटी'] },
]

export const SYMPTOMS: Array<{ name: string; words: string[] }> = [
  { name: 'Fever', words: ['bukhar','bukhaar','bukar','fever','tap','taap','बुखार','ताप','जर','ज्वर'] },
  { name: 'Cough', words: ['khansi','khasi','khokla','cough','खांसी','खासी','खोकला'] },
  { name: 'Cold', words: ['jukam','zukam','sardi','cold','जुकाम','सर्दी','सर्दी-खांसी','सर्दी-खोकला'] },
  { name: 'Diarrhoea', words: ['dast','loose','diarrhoea','diarrhea','julab','जुलाब','दस्त'] },
  { name: 'Vomiting', words: ['ulti','vomiting','उल्टी','उलटी'] },
  { name: 'Body pain', words: ['dard','dukhne','dukhat','दर्द','दुखणे','दुखत','अंगदुखी','angdukhi'] },
]

export const YES_WORDS = ['haan','han','haa','ha','hanji','ji','ho','hoy','hoye','yes','sahi','barobar','theek','thik','ok','okay','bilkul','हाँ','हां','हा','हो','होय','सही','बरोबर','ठीक','जी','बिल्कुल']
export const NO_WORDS = ['nahi','nahin','nahee','nai','na','nako','nahi_','no','galat','chuk','chukla','नहीं','नही','ना','नाही','नको','गलत','चूक']
export const ORDINALS: Record<string, number> = {
  pehla: 1, pahila: 1, pahela: 1, pahile: 1, 'पहला': 1, 'पहिला': 1, 'पहिले': 1, first: 1, one: 1, ek: 1, 'एक': 1,
  doosra: 2, dusra: 2, dusre: 2, 'दूसरा': 2, 'दुसरा': 2, 'दुसरे': 2, second: 2, two: 2, do: 2, don: 2, 'दो': 2, 'दोन': 2,
  teesra: 3, tisra: 3, tisre: 3, 'तीसरा': 3, 'तिसरा': 3, 'तिसरे': 3, third: 3, three: 3, teen: 3, 'तीन': 3,
}
// Particles that end a spoken name ("Sunita Devi ko", "Ramesh la", "Meena ka", "Sita che").
export const NAME_STOP = new Set([
  'bp','ko','ka','ki','ke','kee','hai','ne','se','by','pregnant','month','months','mahine','la','che','chi','cha','chya','aahe','madhe',
  'को','का','की','के','है','ने','से','बीपी','बाय','महीने','ला','चे','ची','चा','च्या','आहे','मध्ये',
])
