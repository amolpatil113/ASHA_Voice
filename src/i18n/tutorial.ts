import type { Lang } from './strings'

export interface TutorialStep {
  title: string
  englishTitle: string
  lines: string[]
  englishLines: string[]
  illustration: string
  speech: string
  example?: string
  englishExample?: string
}

export const TUTORIAL: Record<Lang, TutorialStep[]> = {
  hi: [
    {
      title: 'स्वागत है',
      englishTitle: 'Welcome',
      lines: ['अपनी विज़िट बोलें। ऐप फ़ॉर्म भर देगा।'],
      englishLines: ['Speak your visit. The app fills the form.'],
      illustration: '👋',
      speech: 'स्वागत है। अपनी विज़िट बोलें। ऐप फ़ॉर्म भर देगा।',
    },
    {
      title: 'बोलकर जानकारी दें',
      englishTitle: 'Speak',
      lines: ['माइक दबाएँ और बोलें। अंग्रेज़ी के मेडिकल शब्द भी ठीक हैं।'],
      englishLines: ['Tap the mic and speak. English medical words are fine.'],
      illustration: '🎤',
      speech: 'माइक दबाएँ और बोलें। अंग्रेज़ी के मेडिकल शब्द भी ठीक हैं।',
      example: 'Sunita Devi, 8 mahine pregnant, BP 150 by 100, iron di, do hafte baad',
      englishExample: 'Sunita Devi, 8 months pregnant, BP 150 by 100, gave iron, in two weeks',
    },
    {
      title: 'जाँचकर सेव करें',
      englishTitle: 'Check it',
      lines: ['ऐप रिकॉर्ड पढ़ेगा। सेव करने के लिए “हाँ” और सुधारने के लिए “नहीं” कहें या दबाएँ।', 'सिर्फ़ एक जानकारी बदलने के लिए उसकी पंक्ति दबाएँ।'],
      englishLines: ['The app reads the record back. Say or tap “yes” to save, or “no” to fix it.', 'Tap a row to change just that field.'],
      illustration: '📋',
      speech: 'ऐप रिकॉर्ड पढ़ेगा। सेव करने के लिए हाँ और सुधारने के लिए नहीं कहें या दबाएँ। सिर्फ़ एक जानकारी बदलने के लिए उसकी पंक्ति दबाएँ।',
    },
    {
      title: 'बीपी की सूचना',
      englishTitle: 'BP alert',
      lines: ['नारंगी सूचना का मतलब है: डॉक्टर के पास भेजें।', 'यह सिर्फ़ सूचना है, बीमारी की जाँच नहीं।'],
      englishLines: ['An orange banner means “refer to a doctor”.', 'It only flags; it never diagnoses.'],
      illustration: '🟠',
      speech: 'नारंगी सूचना का मतलब है डॉक्टर के पास भेजें। यह सिर्फ़ सूचना है, बीमारी की जाँच नहीं।',
    },
    {
      title: 'बिना इंटरनेट भी',
      englishTitle: 'Works offline',
      lines: ['रिकॉर्ड फ़ोन में सेव होते हैं। धूसर बिंदु का मतलब बाकी, हरा बिंदु का मतलब सिंक हुआ।', 'इस नमूने में सिंक असली नहीं है।'],
      englishLines: ['Records save on the phone. Grey means pending; green means synced.', 'Sync is simulated in this prototype.'],
      illustration: '📱',
      speech: 'रिकॉर्ड फ़ोन में सेव होते हैं। धूसर बिंदु का मतलब बाकी, हरा बिंदु का मतलब सिंक हुआ। इस नमूने में सिंक असली नहीं है।',
    },
    {
      title: 'आवाज़ न चले तो',
      englishTitle: 'If voice does not work',
      lines: ['हर सवाल के नीचे दिए विकल्प दबाएँ या “फिर सुनें” दबाएँ।', 'डेमो मोड चालू करने के लिए सेटिंग में जाएँ।'],
      englishLines: ['Tap the options under each question, or tap “Hear again”.', 'Turn on Demo mode in Settings.'],
      illustration: '☝️',
      speech: 'आवाज़ न चले तो हर सवाल के नीचे दिए विकल्प दबाएँ या फिर सुनें दबाएँ। डेमो मोड चालू करने के लिए सेटिंग में जाएँ।',
    },
  ],
  mr: [
    {
      title: 'स्वागत आहे',
      englishTitle: 'Welcome',
      lines: ['तुमच्या भेटीची माहिती सांगा. अॅप फॉर्म भरेल.'],
      englishLines: ['Speak your visit. The app fills the form.'],
      illustration: '👋',
      speech: 'स्वागत आहे। तुमच्या भेटीची माहिती सांगा। अॅप फॉर्म भरेल।',
    },
    {
      title: 'बोलून माहिती द्या',
      englishTitle: 'Speak',
      lines: ['माइक दाबून बोला. इंग्रजी वैद्यकीय शब्दही चालतात.'],
      englishLines: ['Tap the mic and speak. English medical words are fine.'],
      illustration: '🎤',
      speech: 'माइक दाबून बोला। इंग्रजी वैद्यकीय शब्दही चालतात।',
      example: 'Sunita Devi, 8 mahine pregnant, BP 150 by 100, iron di, do hafte baad',
      englishExample: 'Sunita Devi, 8 months pregnant, BP 150 by 100, gave iron, in two weeks',
    },
    {
      title: 'तपासून सेव्ह करा',
      englishTitle: 'Check it',
      lines: ['अॅप नोंद वाचून दाखवेल. सेव्ह करण्यासाठी “हो” आणि दुरुस्तीसाठी “नको” म्हणा किंवा दाबा.', 'फक्त एक माहिती बदलण्यासाठी तिची ओळ दाबा.'],
      englishLines: ['The app reads the record back. Say or tap “yes” to save, or “no” to fix it.', 'Tap a row to change just that field.'],
      illustration: '📋',
      speech: 'अॅप नोंद वाचून दाखवेल। सेव्ह करण्यासाठी हो आणि दुरुस्तीसाठी नको म्हणा किंवा दाबा। फक्त एक माहिती बदलण्यासाठी तिची ओळ दाबा।',
    },
    {
      title: 'बीपीची सूचना',
      englishTitle: 'BP alert',
      lines: ['नारंगी सूचना दिसल्यास डॉक्टरांकडे पाठवा.', 'ही फक्त सूचना आहे, आजाराचे निदान नाही.'],
      englishLines: ['An orange banner means “refer to a doctor”.', 'It only flags; it never diagnoses.'],
      illustration: '🟠',
      speech: 'नारंगी सूचना दिसल्यास डॉक्टरांकडे पाठवा। ही फक्त सूचना आहे, आजाराचे निदान नाही।',
    },
    {
      title: 'इंटरनेटशिवायही',
      englishTitle: 'Works offline',
      lines: ['नोंदी फोनमध्ये सेव्ह होतात. राखाडी ठिपका म्हणजे बाकी, हिरवा ठिपका म्हणजे सिंक झाले.', 'या नमुन्यात सिंक खरे नाही; ते फक्त दाखवले आहे.'],
      englishLines: ['Records save on the phone. Grey means pending; green means synced.', 'Sync is simulated in this prototype.'],
      illustration: '📱',
      speech: 'नोंदी फोनमध्ये सेव्ह होतात। राखाडी ठिपका म्हणजे बाकी, हिरवा ठिपका म्हणजे सिंक झाले। या नमुन्यात सिंक खरे नाही; ते फक्त दाखवले आहे।',
    },
    {
      title: 'आवाज चालला नाही तर',
      englishTitle: 'If voice does not work',
      lines: ['प्रत्येक प्रश्नाखालील पर्याय दाबा किंवा “पुन्हा ऐका” दाबा.', 'डेमो मोड सुरू करण्यासाठी सेटिंगमध्ये जा.'],
      englishLines: ['Tap the options under each question, or tap “Hear again”.', 'Turn on Demo mode in Settings.'],
      illustration: '☝️',
      speech: 'आवाज चालला नाही तर प्रत्येक प्रश्नाखालील पर्याय दाबा किंवा पुन्हा ऐका दाबा। डेमो मोड सुरू करण्यासाठी सेटिंगमध्ये जा।',
    },
  ],
}
