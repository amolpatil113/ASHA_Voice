# ASHA Voice

Voice-first health record app for ASHA community health workers in India. The worker speaks a visit in Hindi or Marathi (mixed with English medical words like BP and iron). The app picks the right form, fills it, reads it back, alerts on high BP, and saves it offline. Built for the Scaler Flow "Build for Bharat" hackathon, theme: Healthcare access.

## The problem
ASHA workers do 8-10 home visits a day and record pregnancies, immunisations, newborn checkups and illness by hand or in apps, in a language they do not think in, usually later from memory. Errors lead to missed follow-ups and missed high-risk referrals.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 97 tests
npm run build      # production build with service worker
```
Use Chrome on Android or desktop. The microphone needs HTTPS (or localhost). Deploy the `dist` folder to Vercel or Netlify as a static site. No environment variables, no API keys, no backend.

## Deploy

No environment variables and no secret keys are needed. Put the code on public GitHub first.

### Netlify
1. Go to app.netlify.com, choose Add new site, Import an existing project, pick your GitHub repo.
2. Build settings are read from `netlify.toml` (build `npm run build`, publish `dist`). Click Deploy.
3. Open the `https://...netlify.app` link on your phone. HTTPS is what lets the microphone work.

### Vercel
1. Go to vercel.com/new and import the GitHub repo. Framework preset: Vite (also set in `vercel.json`).
2. Click Deploy. Open the `https://...vercel.app` link on your phone.

### Docker (one command, port 3000)
```bash
docker compose up --build
# open http://localhost:3000
```
The image builds the app and serves it with nginx. `localhost` counts as a secure context, so the microphone works there too.

### After deploying
Open the link in Chrome on Android, tap the menu, choose Add to Home screen, then test speaking in Hindi and Marathi.

## How it works
- Language: speaks "Namaste. Hindi ya Marathi?" (say it or tap a button). Saved in localStorage.
- Say a visit. Keywords pick the form: Antenatal, Immunisation, Newborn, Illness. Extraction is rule-based and deterministic (no LLM), handles Roman and Devanagari, Hindi and Marathi number words, and English medical terms.
- Missing fields turn red and the app asks only for those.
- Read back, then confirm with haan/ho or correct with nahi/nako, "date badlo", "BP 140 by 90", or "nahi, ye teeka hai" (switches form and keeps data).
- BP at or above 140/90 shows an orange referral alert. It only flags for referral. It never diagnoses or prescribes. Implausible values (for example 15/10) are read back for confirmation.
- Failure handling: confidence below 70% asks to repeat (max two retries, then tap-to-select), 5 seconds of silence prompts, mic denied or unsupported browser shows a message and tap controls, unclear names show the three closest known names.

## Easy to use
- Every question shows an example answer in a dashed placeholder box ("Say it like this": "8 mahine", "BP 150 by 100"), in Hindi or Marathi style.
- A 3-step guide at the top: Speak, Check, Saved.
- Four large visit-type buttons start a guided visit, and every question also has tap options.
- "Hear again" replays the last spoken line.

## Hindi and Marathi coverage
- Roman and Devanagari, both languages, plus mixed English medical words.
- Spoken numbers (ek sau pachas, chaar aathvadyanni), ordinal months (aathva mahina), half weights (saade teen kilo), "next week" phrases, "after N months" in Marathi, BP words (blood pressure, raktdaab, upar/var).
- Spelling variants and colloquial words (pet se hai, zukam, injection, DPT, rotavirus, IFA).
- Tests cover every example sentence and every field placeholder in both languages.

## Marathi translation of what was spoken
After the app understands a visit, a card shows what you said and a translation of the understood record in Marathi (or Hindi, switchable), written fully in Devanagari. Names are transliterated by rules, so they can be slightly off. This is built from the extracted fields, not a general translator, so it only translates what the app understood.

## Real vs simulated
| Capability | Status |
|---|---|
| Speech recognition and speech output | Real, via browser Web Speech API |
| Extraction, validation, readback, corrections | Real, runs on device |
| Records in IndexedDB, preferences in localStorage | Real, persists offline |
| App shell offline (service worker) | Real |
| Speech recognition offline | Not available. Chrome sends audio to a server. App shows a message and tap controls |
| Sync to a server | SIMULATED. There is no backend. Pending records flip to synced locally |
| Offline toggle | Demo helper only. It simulates losing connection for the sync indicator |
| Demo records and demo preset utterances | Clearly labelled demo |

## Known limitations
- Dialect and accent accuracy is unproven. Recognition quality depends on the browser engine.
- Marathi voices are rare on devices. The app falls back to a Hindi voice, which reads Devanagari acceptably.
- Name entry without typing relies on speech or tapping a previously known name.
- Name transliteration into Devanagari is rule-based and approximate.
- The app is trained by rules and word lists, not a machine-learning model, so unfamiliar dialect words will be missed.
- Not clinically validated. The BP threshold is a referral prompt, not a diagnosis.

## Demo mode
Settings > Demo mode shows preset utterances (Hindi, Marathi, Devanagari, immunisation, missing field, noisy, unclear name) and reply buttons. They go through the same extraction and flow as real speech. Use it as a backup if the room is noisy.

## 3-minute demo script
1. (0:00) Problem in 15 seconds: ASHA worker, doorway, no desk, paper registers at night.
2. (0:15) Pick Hindi. Tap the mic and say the Sunita Devi sentence. Show the form filling, the readback, the orange BP alert.
3. (1:00) Say "haan". Show Save ho gaya and the grey Pending Sync status with the offline toggle on.
4. (1:20) Show a mistake: say "BP 140 by 90" and only that field changes. Then "nahi, ye teeka hai" and the form switches, keeping the name.
5. (1:50) Marathi run. Then a noisy utterance showing "Awaaz saaf nahi aayi" and the tap fallback.
6. (2:30) Turn offline off, show simulated sync turning grey to green. Close with what it depends on (browser speech API, a future backend) and the launch plan.
