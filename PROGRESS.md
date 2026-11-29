# ASHA Voice build progress (checkpoint 4)

Resume rule: unzip, `npm install`, `npm test` (97 green), `npm run build`.

## DONE
- Everything from checkpoint 3 (full flow, offline, simulated sync, demo mode, PWA)
- Checkpoint 4 (user feedback): example placeholders for every question and the dashboard; much deeper Hindi/Marathi
  extraction (spoken numbers, ordinal months, later-months, next week, saade weights, colloquial words, more
  symptoms/vaccines); Marathi/Hindi translation card (rule-based transliteration + Devanagari readback); step guide;
  visit-type grid; Hear again; settings collapsed; bilingual headings. 97 tests pass, build OK.

## NOT VERIFIED
- Real mic/TTS on real Android Chrome; visual check at 360x800 in a real browser; no live deploy yet

## NEXT (user side)
Phone test, GitHub, deploy (Vercel/Netlify), demo video (script in README), pitch deck PDF, submit before 30 Nov 11:59 pm.
Possible next from Claude: pitch deck outline, demo script polish, fixes after phone testing.

## Checkpoint 5 additions
Dockerfile (multi-stage node -> nginx), docker-compose.yml (3000:80), nginx.conf, .dockerignore, .env.example (no vars needed),
netlify.toml, vercel.json, README Deploy section. Docker image not run here (no docker); the same steps were simulated on a clean copy (npm ci, build, serve on 3000).
Pitch deck: ASHA-Voice-Pitch-Deck.pdf (6 text-based pages covering the 4 required points + honest limits). Source script not in repo.
