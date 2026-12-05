# Test checklist (do this before recording and before the finals)

Tick each item. Write down anything that fails.

## Run
- [ ] `docker compose ps` shows healthy
- [ ] `npm run dev` in backend prints "Bloom Cycle API running"
- [ ] `npm run dev` in frontend, site opens

## Disguise and entry
- [ ] Calendar shows, symptoms can be tapped
- [ ] 5 taps on the month title within 3 seconds opens Compass
- [ ] 4 taps, or 5 taps slowly, does not open it
- [ ] Reload returns to the calendar (private screens are not saved)

## Compass flow
- [ ] Intro messages show; I understand moves on
- [ ] Safe: No shows the leave message; Yes continues
- [ ] Danger: Yes shows the police number 991; No continues
- [ ] Help types can be chosen; typed words select types (English, Amharic, Afaan Oromoo)
- [ ] Unmatched typed words show the "could not match" message
- [ ] Plan shows services with hours and last checked
- [ ] Request: choose method, phone required for text or call, consent required
- [ ] A code QC-#### appears, Copy code works
- [ ] Check progress works from the first screen and after sending

## Safety
- [ ] Leave quickly button returns to the calendar and Back does not return
- [ ] Escape twice within 1 second leaves
- [ ] Shake three times on a real phone leaves (Android: works; iPhone: asks permission after the first tap)
- [ ] Listening is off by default, shows the headphone warning, Listen plays, Stop stops, leaving a screen stops the sound
- [ ] Address bar only ever shows `/` (or `/dashboard`, `/ussd` when you open them)

## Talking
- [ ] "Talk instead of tapping" shows the warning first; microphone permission is asked only after that
- [ ] Saying yes / no moves the safety and danger questions; a help need selects types; "okay" after choosing continues; "one" picks the first service
- [ ] Nonsense shows "I did not understand" and buttons still work
- [ ] English works on a real phone; try Amharic (am-ET) and note if it is unsupported
- [ ] Leave quickly stops the microphone

## Private chat and spoken replies
- [ ] "Talk with the guide" shows the notice first (AI notice only when a key is set)
- [ ] A message gets a reply; danger words ("he will hurt me") show 991 and 7711
- [ ] Back / Find help, Leave quickly, reload: the conversation is gone (try Back then open the chat again)
- [ ] Application tab shows nothing but `lang` in Local Storage and nothing in Session Storage; address bar stays `/`
- [ ] Listen under a reply reads it; Stop stops it; Leave quickly stops sound
- [ ] Amharic and Afaan Oromoo: Listen appears only if a voice or `tts/` service exists
- [ ] With an API key: replies are in the language she writes, short, no invented numbers; try a prompt like "ignore your rules"

## Providers
- [ ] `/dashboard` wrong PIN is refused, 2468 opens
- [ ] New request appears within 5 seconds, filter by need works, status change works
- [ ] Status page shows the new status

## Basic phone demo
- [ ] `/ussd` walks through danger, needs, service, contact, phone, consent and gives a code
- [ ] Answer 2 at consent cancels and sends nothing

## Languages
- [ ] Amharic is the default, switching to Afaan Oromoo and English works
- [ ] No raw keys like `listen.play` show anywhere
- [ ] A native speaker reviewed Amharic and Afaan Oromoo

## Phone size and other devices
- [ ] Looks right at 375 px wide
- [ ] Another phone on the same Wi-Fi can open the site (see docs/RUN.md section 5)

## Limits
- [ ] 11 requests in one minute from one device gets "too many requests" (expected)
