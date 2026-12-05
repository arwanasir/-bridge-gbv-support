# Deploy Bloom Cycle on Render

One web service (API + website) and one Postgres database, defined in `render.yaml`.

1. Push this branch to GitHub and merge it into `main` (or deploy the branch).
2. In Render: **New → Blueprint**, pick the repo, then **Apply**.
3. When asked, enter `ANTHROPIC_API_KEY` (optional; without it the chat uses simple fixed replies).
4. After deploy, open the service's **Environment** tab and read `PROVIDER_PIN` (generated). Use it to open `/dashboard`.
5. Health check: `https://<your-app>.onrender.com/api/health`.

Notes
- Free web services sleep after ~15 min idle; open the site once before a demo. The free database expires after 30 days.
- Amharic / Afaan Oromoo spoken replies need the local speech service (`tts/`), which cannot run on the free tier (and its models are non-commercial). Online, those languages use the phone's own voice if it has one.
- Services are seeded on every start. For demo requests on the dashboard, run `npm run seed:demo` from the service's Shell tab.
