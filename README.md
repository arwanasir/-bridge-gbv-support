# Bloom Cycle

A private website that guides a woman who experienced violence to help, without leaving a trace.
It opens as an ordinary period tracker. Only a secret gesture opens the real guide, called **Compass**.

Built for the BRUH-Enat Women's Tech Innovation Hackathon 2026, Track 01: Reporting GBV and Accessing Support.
All data in this project is fictional.

## The problem

Facts quoted by the hackathon (EDHS 2024-25): 24% of Ethiopian women report physical violence and 8% sexual violence, and 58% of those who experienced violence never told anyone or sought help. Survivors repeat their story at every door, directories go out of date, referrals fall through, and almost no data reaches service planners. A phone is also not private: an abuser can see the screen, the history, the apps.

## How it works

1. **Disguise.** The app looks and works like a period tracker (calendar, symptoms, daily tip).
2. **Secret entry.** Tap the month title 5 times within 3 seconds.
3. **Compass.** A short guided chat. It does not ask for a name. The woman chooses what help she needs: health, emotional support, legal help, or a safe place. Danger is asked early and shows the free police number.
4. **Plan.** Verified services near her (fictional in this demo) with hours and "last checked" dates, plus free hotlines.
5. **Safe request.** She can ask one service to contact her, by text or call, at a time she chooses, with explicit consent. She receives an anonymous code (for example QC-1234).
6. **Progress.** With only the code she can check: sent, received, contacted, completed.
7. **Provider side.** Services see requests in a PIN-protected dashboard, update status, and see simple counts that show where help is missing.

## Features

| Area | What it does |
|---|---|
| Safety | Disguise, secret gesture, Leave quickly button, press Escape twice, shake the phone three times, no private address in history |
| Voice | Listen-first audio for women who cannot talk or read easily. Opt-in, headphone warning, never plays by itself, stops on Leave |
| Talking | "Talk instead of tapping": she answers yes/no, names the help she needs, or picks a service by number out loud. Opt-in with a clear warning; we never record or store audio |
| Typing | Type a few words in any of the three languages; plain keyword matching picks help types. Nothing is sent or stored |
| Private chat | Talk with the guide in her own words (Amharic, Afaan Oromoo, English), like an AI assistant. The conversation lives only in the open page and vanishes when she goes back, leaves quickly, reloads or closes. Hotline numbers always appear when danger words are written |
| Spoken replies | Replies can be read aloud in Amharic and Afaan Oromoo, using a voice on the phone if there is one, otherwise a local speech service (`tts/`) |
| No internet | `/ussd` shows the same flow as a numbered phone menu (USSD/SMS style) for basic phones |
| Languages | Amharic (default), Afaan Oromoo, English |
| Providers | PIN dashboard with filters, status updates, live counts |
| Protection | Rate limiting on the API, consent required, no names collected |

## Privacy and do-no-harm design

- No name, email, location or account. The only link between her and the system is a random code she keeps.
- The only thing stored in the browser is the language choice.
- The private screens never get their own web address, so the browser history shows only the calendar.
- Leave quickly replaces the page, so Back does not return to it.
- Contact details are collected only when she asks to be contacted, with a consent tick, and are shown only to the dashboard.
- Audio never starts alone, warns about headphones first, and stops when she leaves. The microphone is used only for the opt-in "Talk instead of tapping".
- Talking uses the phone browser's own speech recognition, only after she turns it on and reads a warning. In some browsers (for example Chrome) the browser company processes the sound, not us; we never record or store it. It works only in languages the phone supports, and Afaan Oromoo and Amharic support varies, so tapping and typing always remain.
- Private chat: nothing is written to the browser storage, the address or our database, and our server does not log messages. With an API key set, the words she writes are sent to the AI provider (Anthropic) to write each reply, and the app says so before the chat starts. Without a key the chat gives fixed replies and sends nothing anywhere. A keyboard on her phone may still remember typed words; we cannot control that.
- Spoken Amharic and Afaan Oromoo use a speech service on our own machine, so the words do not go to an outside company.
- Clear message that Compass is an automated guide, not a person, and gives no medical or legal advice.

## Tech

- Frontend: React 19, Vite, TypeScript (strict), one stylesheet, no UI library.
- Backend: Node, Express, TypeScript, zod validation, in-memory rate limiting.
- Database: PostgreSQL 16 in Docker.
- All text lives in `content/locales/*.json` and services in `content/services.json`.

## Run it

See [docs/RUN.md](docs/RUN.md). Short version, from the top folder:

```powershell
docker compose up -d
cd backend; Copy-Item .env.example .env; npm install; npm run seed; npm run seed:demo; npm run dev
```

In a second terminal:

```powershell
cd frontend; npm install; npm run dev
```

## Demo access

- Open the site, tap the month title 5 times quickly.
- Provider dashboard: `/dashboard`, PIN `2468`.
- Demo request codes: `QC-1001` to `QC-1006`.
- Basic phone demo: `/ussd`.

## Honest limits and next steps

- Services and phone numbers are fictional. A real launch needs a verified, regularly updated directory with the organisations.
- Amharic and Afaan Oromoo wording must be checked by native speakers; audio recordings for those two languages still need to be made (see `docs/audio-script.md`).
- The USSD screen is a simulation. A real version needs a telecom partner and shortcode.
- The dashboard PIN is a demo. A real version needs per-organisation accounts and an audit log.
- A browser cannot hide everything (for example a phone with spyware). Compass reduces risk; it does not remove it.
- Next: partner pilot with one organisation, offline support, safety review with survivors and practitioners, hotline confirmation with the organisers.

## Team

Arwa (backend), Sekina (frontend), Tesnim.

## More documents

- [docs/RUN.md](docs/RUN.md): running and trying everything
- [docs/demo-script.md](docs/demo-script.md): 3-minute demo video script
- [docs/test-checklist.md](docs/test-checklist.md): what to test before recording
- [docs/pitch-qa.md](docs/pitch-qa.md): hardest judge questions with answers
- [docs/pitch-day2.md](docs/pitch-day2.md): 10-minute finals plan
- [docs/audio-script.md](docs/audio-script.md): recordings to make
- [docs/deck-outline.md](docs/deck-outline.md) and `docs/Bloom-Cycle-deck.pptx`: architecture and pitch deck
