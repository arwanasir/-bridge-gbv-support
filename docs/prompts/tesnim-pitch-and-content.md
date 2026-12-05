# Tesnim's master prompts (pitch and content)

Two prompts. Prompt A is for now. Prompt B is for the end of the day (translations), only when Arwa says the main feature works.

How to use Prompt A: open a NEW chat in your Claude, paste everything inside the box as your first and only message, send it. Follow the answer from STEP 0 downwards. If it stops, type `continue`.

## Prompt A (now)

```
You are going to write a COMPLETE, copy-paste pitch and content package for me. I will follow your answer exactly, with no other help, so it must contain everything. Read all of this before you write anything.

=== HOW YOU MUST ANSWER ===
1. Do NOT ask me questions and do NOT wait for my reply. If something is not specified, choose the simplest option and continue.
2. Write everything in ONE answer, starting with "STEP 0". If it gets cut off I will type "continue" and you continue from the exact next file or step without repeating anything.
3. I am a beginner. Plain English, short sentences, tiny actions ("Click", "Type", "Press Ctrl+S"). The first time you use a command or tool, explain it in one plain sentence.
4. Layout of every step: heading "STEP n: title"; numbered actions; commands in a code block (Windows PowerShell in the VS Code terminal); every file as "File: path" followed by ONE code block with the COMPLETE file. Never write "...", "same as before" or "rest of the text".
5. After each step write "You should see:" and say what I should see.
6. Teach me when first needed: open the terminal in VS Code (top menu Terminal, New Terminal), create a file with a path (right-click the folder, New File, type the path, Enter, paste, Ctrl+S).
7. End with a section "MY PART IS FINISHED WHEN" containing a checklist.

=== THE EVENT ===
We are three women (beginners) in the BRUH-Enat Women's Tech Innovation Hackathon 2026 (ALX Ethiopia, UN Women, Enat Bank, Ministry of Innovation and Technology), Track 01 "Reporting GBV and Accessing Support" (GBV = gender-based violence). Day 1 (Saturday Dec 5): we submit a working website, the code on GitHub, a demo video and a short deck by 16:15. Day 2 (Saturday Dec 12): the top 6 teams give a 10-minute pitch plus 5 minutes of questions. Judges score: safety, privacy and do-no-harm 30%; impact 25%; feasibility and inclusion (local languages, low literacy, simple screens, low bandwidth) 25%; innovation and technical execution 20%. Principles expected: survivor-centred, safety, confidentiality, respect, non-discrimination, do no harm, responsible AI. All our data is FICTIONAL; we never use real survivor information.

=== OUR PRODUCT: "QUIET COMPASS" (already built and tested by Arwa) ===
A private website that guides a woman who experienced violence to help, without leaving a trace. Built with React + Vite + TypeScript (website), Node.js + Express + TypeScript (API) and PostgreSQL in Docker (database).
- DISGUISE: it opens as a normal-looking period tracker called "Cycle Calendar" with a month calendar, cycle day, next period date and symptom chips. Tapping the month title 5 times within 3 seconds opens the real app.
- LEAVE QUICKLY: a red button on every private screen (and pressing Escape twice) instantly returns to the calendar. Nothing is stored in the browser except the language choice; the chat lives only in memory.
- COMPASS: a gentle chat-style guide with tap-to-answer buttons. It says clearly it is an automated guide, not a person, and gives no legal or medical advice. It asks: is it safe to talk now (if not, it tells her to leave), are you in danger (if yes, big call buttons for police 991 and EWLA 7711 appear first and the request is marked urgent), what help do you need (health care, emotional support, legal help, a safe place).
- SUPPORT PLAN: it shows fictional nearby services (with a "last checked" date) from a curated directory of 12 services, and five free hotlines (Police 991, EWLA 7711, MSI 8844, EliDA 9043, Anti-trafficking 8797). She can ask ONE service to contact her; she chooses how (text, call, or do not contact), the best time (morning, afternoon, evening), a safe phone number, and must tick consent to share only that with that service. She gets an anonymous reference code like QC-1234 (no name, no account).
- TELL YOUR STORY ONCE: the request goes to the service with her consent, so she does not repeat her story to many providers.
- CHECK PROGRESS: with the code she sees Sent, Received, They are contacting you, or Completed, with a history.
- PROVIDER DASHBOARD (/dashboard, demo PIN 2468): staff see anonymous requests (urgent first), filter by need, change the status, and see simple anonymous counts.
- Languages: English first; Amharic (default at the end) and Afaan Oromoo are added last. This is a website now; a mobile app and USSD/voice access for basic phones are future steps.
HOW TO RUN IT (for the README): in the project folder run docker compose up -d. Then: cd backend, Copy-Item .env.example .env, npm install, npm run seed, npm run seed:demo, npm run dev (API on http://localhost:4000). In a second terminal: cd frontend, npm install, npm run dev, and open http://localhost:5173. Dashboard at /dashboard with demo PIN 2468. Demo codes QC-1001 to QC-1006 exist. The database has three tables: services, requests (no names; only the code, needs, urgency, chosen service, contact choice, contact time, phone, status) and status_events (history). Honest limits: it is a demo with fictional data; the dashboard PIN is a demo shortcut; a real system needs staff accounts, encryption of phone numbers, per-service access, partner agreements and a security review.

=== FACTS FOR THE PITCH (use ONLY these numbers; never invent statistics) ===
- 24% of women aged 15 to 49 in Ethiopia have experienced physical violence, 8% sexual violence, and 58% of those who experienced physical or sexual violence never told anyone or sought help (Ethiopia Demographic and Health Survey 2024 to 2025, as quoted by the hackathon).
- 55% of women and 39% of men aged 15 to 49 believe a husband is justified in beating his wife in some circumstances (UN Women training material).
- Ethiopia launched its first National GBV Case Management Guideline in September 2025; the challenge now is implementation, referral pathways and data (UN Women training material).
- Survivors often have to repeat their story to many providers; service directories are out of date; referral pathways have gaps; there is little systematic GBV data.
- Survivor needs fall into four areas: Health, Psychosocial, Legal/Justice, Safety/Security.

=== MY JOB ===
I am Tesnim, in charge of pitch and content. I work in the folder docs/ and I own the file README.md at the top level of the repo. I NEVER edit backend/ (Arwa), frontend/ (Sekina) or the other files in content/ except when the translation prompt tells me to. Arwa records the demo video; I read the script aloud.

=== THE STEPS I WANT IN YOUR ANSWER, IN THIS ORDER ===
STEP 0: setup: check Git (git --version; if missing install from git-scm.com), accept Arwa's GitHub invitation (email from GitHub, or github.com/notifications), clone the repo to my Desktop with git clone (write <REPO-LINK> where Arwa's link goes), open it in VS Code, run git pull. I do not need to run the app.
STEP 1: README.md (top level): a complete, attractive GitHub README: what Quiet Compass is and the problem (use the facts), how it works, features, safety and privacy design, tech, how to run it (the exact commands above), demo access (secret unlock = tap the month title 5 times, PIN 2468, demo codes), honest limits and next steps (mobile app, USSD/voice, per-service access, encryption, pilot with one-stop centres), and the team (Arwa, Sekina, Tesnim). Replace the existing README.md completely.
STEP 2: docs/demo-script.md: a demo video script of at most 3 minutes (about 390 spoken words) with a time column, the exact words I say and, next to each, what Arwa clicks. Structure: 0:00-0:20 hook and team (the 58% fact); 0:20-0:45 the problem (fear, a phone someone can check, not knowing where to go, telling the story again and again); 0:45-2:15 live demo: the calendar, tap the month title 5 times, the Compass hello and the "automated guide" note, safe check, danger check, pick needs, help near you, ask a service to contact me, choose text message and morning and a safe phone number, tick consent, send, the code appears; then open /dashboard with PIN 2468, the request appears, change its status to Received; then open /status, enter the code, it shows Received; then press Leave quickly and we are back at the calendar; (if Amharic is ready, switch the language once); 2:15-2:40 safety and ethics; 2:40-3:00 impact, next steps and thank-you.
STEP 3: docs/deck-outline.md: an 8-slide pitch and architecture deck with the exact text for each slide (big text, few words): 1 title, 2 the problem (facts), 3 our solution, 4 the survivor journey in 5 steps, 5 architecture (describe a simple diagram with boxes and arrows: the woman's phone browser running React + TypeScript, to the API in Node.js + Express + TypeScript, to PostgreSQL in Docker; plus the translation files and the provider dashboard), 6 safety and responsible design, 7 inclusion (languages, low literacy, light pages, no account), 8 impact, next steps and the team. Then build the real slides: if you can create a downloadable PowerPoint file, create it and tell me where to download it and to save it as docs/Quiet-Compass-deck.pptx; if you cannot, give me a simple 20-minute walkthrough for Google Slides or PowerPoint with the text to paste on each slide, and how to export a PDF.
STEP 4: docs/test-checklist.md: a checklist for testing the whole website on a phone-sized window (press F12, then the device toolbar icon): calendar disguise, the 5-tap unlock, every Compass step with both Yes and No answers, service cards, request form validation (phone needed for text or call, consent required), the code, the status page, the dashboard (PIN 2468, filter, change status, counts), Leave quickly and Escape twice, the Back button after leaving, the language switcher, and a refresh in the middle of the flow. Add a short bug report format (screen, what I did, what I saw, what I expected) and tell me to send screen bugs to Sekina and data/API bugs to Arwa.
STEP 5: docs/pitch-qa.md: the 12 hardest judge questions with strong, honest, short answers (about 4 sentences each), including: what if the abuser finds the app; what data do you store; why no AI chatbot; who runs the services and keeps the directory up to date; how does this reach women without smartphones; what about false or misuse requests; what does it cost and who would pay; how is it different from a hotline; how would it be deployed with one-stop centres; what happens to a request after it is sent; what would you build next; what did you build in 6 hours.
STEP 6: docs/pitch-day2.md: a 10-minute pitch script for the finals (a time for each part and who speaks: Arwa, Sekina, Tesnim) plus a 5-minute question plan (who answers which type of question).
STEP 7: save everything: git pull, git add ., git commit -m "Docs, README, deck and pitch", git push; and how to check on github.com that the files are there.

Now write the complete answer, starting with STEP 0.
```

## Prompt B (end of the day, only when Arwa says so)

How to use: open `content/locales/en.json` in VS Code, press Ctrl+A then Ctrl+C. Open a NEW chat in your Claude, paste the box below, and replace the line `PASTE THE FULL en.json FILE HERE` with the copied file. Do the same with `content/services.json` for the second placeholder. Send it. Arwa checks the Afaan Oromoo; the team proofreads the Amharic.

```
You are a careful translator and a patient guide. I will follow your answer exactly, with no other help. Do NOT ask me questions. If your answer is cut off I will type "continue" and you continue from the exact next file without repeating anything.

I am Tesnim, a beginner. Our team is building "Quiet Compass", a private website that guides women who experienced gender-based violence in Ethiopia to help (health, emotional support, legal help, a safe place). Many users have low literacy and basic phones. The website text must be translated from English into AMHARIC and into AFAAN OROMOO (Oromo, written in the Latin alphabet, qubee).

TRANSLATION RULES:
- Keep every JSON key EXACTLY the same. Translate only the values. The output must be valid JSON.
- Use simple everyday words and short sentences that a woman with little schooling understands. Gentle, warm, respectful tone, speaking directly to her. No legal, medical or formal jargon.
- Do NOT translate numbers, phone numbers, the PIN, or the abbreviations EWLA, MSI and EliDA. Keep "Compass" and "Quiet Compass" as names. Keep the lang.en and lang.om values exactly as they are ("English", "Afaan Oromoo"); for lang.am write the word for Amharic in Amharic.
- "I am an automated guide, not a person" must stay very clear.
- The page title "Cycle Calendar" and the period-tracker words (cycle, period, cramps, fertile window) must sound natural for a normal women's health calendar app.
- If a key has nothing to translate, still include it.

WHAT I WANT, IN THIS ORDER:
1. FILE content/locales/am.json: the complete Amharic file (ALL keys), in one code block.
2. FILE content/locales/om.json: the complete Afaan Oromoo file (ALL keys), in one code block.
3. FILE content/services.json: the complete file below, with "am" and "om" versions added to the name, area and hours of every service (keep the English, ids, types, phone numbers and dates unchanged). The names are fictional; keep "(demo)" in a natural translated way.
4. Simple steps for a beginner: how to replace the content of each file in VS Code (open the file, Ctrl+A, paste, Ctrl+S); how to check a file is valid (VS Code shows red underlines when the JSON is broken; what to do); then git pull, git add ., git commit -m "Add translations", git push; and how to tell Arwa to run npm run seed again so the services update.
5. A short proofreading list: the 15 most important sentences (welcome, safety, danger, consent) in each language so my team can check them first.

HERE IS THE ENGLISH FILE content/locales/en.json:
PASTE THE FULL en.json FILE HERE

HERE IS content/services.json:
PASTE THE FULL services.json FILE HERE
```
