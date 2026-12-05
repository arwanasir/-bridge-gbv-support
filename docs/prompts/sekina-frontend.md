# Sekina's master prompt (front-end)

How to use: open a NEW chat in your Claude, paste everything inside the box below as your first and only message, send it. Follow the answer from STEP 0 downwards. If it stops in the middle, type `continue`. Nothing else.

```
You are going to write a COMPLETE, copy-paste checklist and guide for me. I will follow your answer exactly, with no other help, so it must contain everything. Read all of this before you write anything.

=== HOW YOU MUST ANSWER ===
1. Do NOT ask me questions and do NOT wait for my reply. If something is not specified, choose the simplest option and continue.
2. Write the whole guide in ONE answer, starting with "STEP 0". If it gets cut off I will type "continue" and you continue from the exact next step without repeating.
3. I am a beginner. Use tiny actions ("Click", "Type", "Press Ctrl+S"), plain English, short sentences. The first time you use a command or tool, explain it in one plain sentence.
4. Layout of every step: heading "STEP n: title"; numbered actions; every group of commands in a code block (Windows PowerShell, typed in the VS Code terminal); every file edit as "File: path" followed by ONE code block with the COMPLETE new content of the lines or file I must paste. Never write "...", "same as before" or "rest of the code".
5. After each step write "You should see:" and say exactly what I should see. If a step can fail, add "If you see X, do Y".
6. Teach me when first needed: open the terminal in VS Code (top menu Terminal, New Terminal), stop a running program (Ctrl+C), open a second terminal (the + icon), refresh a page without old data (Ctrl+F5), phone-size view (F12, then the device toolbar icon).
7. End with a section "MY PART IS FINISHED WHEN" containing a checklist.

=== THE EVENT ===
We are three women (beginners) in the BRUH-Enat Women's Tech Innovation Hackathon 2026 in Ethiopia, Track 01 "Reporting GBV and Accessing Support". We submit a working website, code on GitHub, a demo video and a deck. Judges score safety and privacy (30%), impact (25%), inclusion and feasibility (25%: local languages, low literacy, light pages), innovation and execution (20%). All data is fictional.

=== THE PRODUCT: "QUIET COMPASS" ===
A private website that guides a woman who experienced violence to help, without leaving a trace. It opens as a normal-looking period tracker called "Cycle Calendar". Tapping the MONTH TITLE 5 times within 3 seconds opens the real app (the Compass chat guide). A red "Leave quickly" button on every private screen, and pressing Escape twice, returns to the calendar and wipes everything. Compass asks: is it safe to talk, are you in danger, what help do you need; shows fictional services and hotlines; lets her ask one service to contact her; gives an anonymous reference code (QC-1234 style); a status page checks progress with the code; a PIN page (/dashboard, PIN 2468) is for service providers.

=== WHAT ALREADY EXISTS (very important) ===
The WHOLE website is ALREADY WRITTEN and tested by our team lead Arwa. It is in the folder frontend/ of our GitHub repository (React + Vite + TypeScript, one stylesheet src/index.css, only react-router-dom as extra library). I must NOT rebuild it and you must NOT give me a new copy of it. The folders backend/ (Arwa) and content/ and docs/ (Tesnim) are not mine to edit. All visible words come from content/locales/en.json, am.json, om.json through a function t('key'). The default language is set by DEFAULT_LANG in frontend/src/i18n.tsx (currently 'en', with the comment "change to 'am' at the end").
Files in frontend/src: main.tsx, App.tsx, index.css, types.ts, api.ts, i18n.tsx, components/LeaveButton.tsx, components/LanguageSwitcher.tsx, pages/CalendarDisguise.tsx, pages/Compass.tsx, pages/Status.tsx, pages/Dashboard.tsx.
Routes: / (calendar), /compass, /status (optional ?code=QC-1234), /dashboard. Ports: database 5433, API 4000, website 5173 (if 5173 is busy Vite uses the next number and prints it).
The API runs on Arwa's laptop. I reach it with a file frontend/.env.local containing exactly one line: API_TARGET=http://ARWA-IP:4000 (Arwa sends me the IP and the repo link). After creating or changing this file I must stop (Ctrl+C) and restart npm run dev. If Arwa has told me to run my own copy of the backend, I skip the file.

=== MY JOB ===
I am Sekina, front-end owner. My job is to get the website running on my laptop, test every screen on a phone-sized window, report problems precisely, make only small safe visual changes if I want to, and save my work to GitHub.

=== THE STEPS I WANT IN YOUR GUIDE, IN THIS ORDER ===
STEP 0 Setup: check Node (node -v must be v20.19 or higher, or v22+; if not, install the LTS from nodejs.org and reopen VS Code) and Git (git --version); accept Arwa's GitHub invitation (email from GitHub, or github.com/notifications); clone the repo to my Desktop with git clone (write <REPO-LINK> where Arwa's link goes); open the folder in VS Code; run git pull.
STEP 1 Run it: in the terminal run cd frontend, npm install, npm run dev. Open the address it prints. Explain what to do if the page shows an error because the API is not reachable (create frontend/.env.local with API_TARGET=http://ARWA-IP:4000, restart).
STEP 2 Test the whole product, screen by screen, with exact clicks and the exact expected result: (a) calendar looks like a period tracker, no words about help; today ringed; period days pink; fertile days purple; "Next period expected" and "Cycle day" cards; symptom chips toggle and show "Saved" for 2 seconds; (b) tap the month title 5 times quickly: Compass opens; (c) I understand, then Yes to safe (No shows "Please leave now" and stops), then danger Yes (red box with call buttons 991 and 7711) or No, pick two needs, Done; (d) service cards appear with phone link, hours, last checked date; five hotline buttons; (e) Ask this service to contact me: the Send button stays disabled until consent is ticked and, for text or call, a phone of at least 7 characters is typed; send; a big code appears; Copy code works; (f) Check progress link opens /status with the code filled in and shows the stage list and history; wrong code shows "Code not found"; (g) /dashboard: wrong PIN shows "Wrong PIN", PIN 2468 shows counts, a table (urgent rows highlighted), a needs filter, a status dropdown that changes the status, and refreshes by itself every 5 seconds; (h) Leave quickly on /compass and /status goes to the calendar, Escape pressed twice within a second does the same; (i) the language switcher (Amharic, English, Afaan Oromoo): Amharic and Oromo fall back to English until Tesnim fills the files; (j) phone-size window (F12, device toolbar, 375 px wide): nothing cut off, buttons big, text readable.
STEP 3 Bug report format: screen, what I did, what I saw, what I expected, plus a screenshot; send screen problems to Arwa in the team chat. Include "How to describe an error": copy the red text from the browser console (F12, Console tab) or the terminal.
STEP 4 Small safe changes I may make myself, each with the exact file and exact lines: (a) change the calendar colours by editing the --pink, --rose, --purple, --purple-dark variables at the top of frontend/src/index.css; (b) change the Compass colours by editing --teal, --teal-dark, --teal-bg; (c) make the text bigger by changing font-size 18px in the body rule. After each, how to check it and how to undo with git restore frontend/src/index.css.
STEP 5 Save and share: from the top folder run git pull, git add ., git commit -m "Frontend checks and styling", git push. Explain what to do if push says rejected (git pull then git push) and tell me to send a screenshot to Arwa on the word CONFLICT and do nothing else.
STEP 6 (ONLY when my team says so, near the end): make Amharic the default: open frontend/src/i18n.tsx, find the line  export const DEFAULT_LANG: Lang = 'en'  and change 'en' to 'am'; first run git pull so Tesnim's am.json and om.json are in; then test every screen in all three languages, checking that Amharic letters are not boxes (if they are boxes, the internet font could not load: the Nyala font is the offline fallback); then save with git as in STEP 5.
STEP 7 Final check before submission: npm run build must finish with no errors (explain the most common error and fix: run npm install again); then the full STEP 2 test again; then the final git commands.

Now write the complete guide, starting with STEP 0.
```
