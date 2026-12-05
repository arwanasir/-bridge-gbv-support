# Finals pitch: 10 minutes plus 5 minutes of questions

Three speakers: Arwa (system and safety), Sekina (the woman's experience), Tesnim (impact and next steps). Agree who says what; swap if you prefer.

| Min | Who | Content | On screen |
|---|---|---|---|
| 0:00-1:00 | Tesnim | The problem: 24% physical violence, 8% sexual, 58% never told anyone or sought help. Survivors repeat their story, directories are outdated, referrals fall through, little data. "A phone is not private." | Slide 2 |
| 1:00-2:00 | Sekina | Our idea in one line: a period tracker that quietly guides a woman to help. Who it is for. | Slide 3 |
| 2:00-5:00 | Sekina | LIVE demo: calendar, 5 taps, listen, type words, plan, request, code. Then Leave quickly. | Live site (backup: the video) |
| 5:00-6:30 | Arwa | Provider dashboard and the data it creates. Architecture in one picture: React, Express, PostgreSQL. | Live dashboard, slide 5 |
| 6:30-8:00 | Arwa | Safety and do-no-harm: no name, consent, history, Leave quickly, no speech-to-text, rate limiting. Honest limits. | Slide 6 |
| 8:00-9:00 | Tesnim | Inclusion: three languages, listening, basic-phone menu. Impact measures. | Slide 7 |
| 9:00-10:00 | Tesnim | Next steps and ask: pilot with one organisation, verified directory, native-speaker review. Close. | Slide 8 |

## Before you walk on
- Start Docker, API and website 15 minutes early. Run `npm run seed:demo`.
- Open the site at phone size. Have the demo video ready as backup.
- Keep the dashboard in a second tab, PIN 2468.
- Set the language you want judges to see first.

## Questions (5 minutes)
Use `docs/pitch-qa.md`. Whoever knows the topic best answers; do not interrupt each other. If you do not know: say so, and say how you would find out.

## Rules for yourselves
- All data is fictional: say it once, early.
- Never invent a statistic. Use only the facts on slide 2.
- Typed words on the help screen are plain keyword matching. The Private chat is the part that uses AI: say so openly, and say what is sent (her words, to the AI provider) and what is not kept (anything, by us).
- Do not say "secure" about the dashboard; say "demo PIN, real version needs accounts".
