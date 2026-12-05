# Audio script (record these, one file per key)

Save each as `<key>.mp3` (or `.wav`) in `frontend/public/audio/am/` (Amharic) and `frontend/public/audio/om/` (Afaan Oromoo). The text for each key is in `content/locales/am.json` and `om.json`. Then run `npm run audio:manifest` in `frontend`.

Record in a quiet room, calm and slow, one sentence per file. Have a native speaker check the wording first.

| Key | English meaning |
|---|---|
| chat.hello | Hello. I am Compass, your private guide. |
| chat.ai_note | I am an automated guide, not a person. I cannot give legal or medical advice, but I can show you who can. |
| chat.p1 | I do not ask for your name. |
| chat.p2 | Nothing is saved on this phone. |
| chat.p3 | You choose what to share and who can contact you. |
| chat.safe_q | Is it safe for you to talk now? |
| unsafe.title | Please leave now |
| unsafe.body | Press Leave quickly. You can come back when you feel safe. |
| danger.title | Are you in danger right now? |
| needs.title | What kind of help do you need? |
| needs.sub | You can choose more than one. |
| plan.intro | Thank you for telling me. Here is the help I found for you. |
| contact.intro | I can ask this service to reach you safely. You decide how. |
| done.title | Your request was sent |
| done.hint | Remember this code. You need it to check progress. We cannot find it if you lose it. |
