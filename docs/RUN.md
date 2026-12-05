# Quiet Compass: run everything (Arwa)

Tested on Windows with Docker Desktop, Node 24. Ports: database 5433, API 4000, website 5173.

## 1. Database (Docker Desktop must be running)

From the project's top folder:

```powershell
docker compose up -d
docker compose ps
```

Wait until it says `healthy`.

## 2. Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run seed
npm run seed:demo
npm run dev
```

Expected: `Seeded 12 services.`, `Demo requests added.`, then `Quiet Compass API running at http://localhost:4000`.
Leave this terminal open.

Quick check in a second terminal:

```powershell
Invoke-RestMethod http://localhost:4000/api/health
```

## 3. Website

In a second terminal, from the top folder:

```powershell
cd frontend
npm install
npm run dev
```

Open the address it prints (normally http://localhost:5173; if that port is busy it uses the next one and prints it).

## 4. Try it

1. The calendar opens. Tap the month title (for example "December 2026") 5 times within 3 seconds.
2. Compass opens. Go through: I understand, Yes (safe), Yes or No (danger), pick needs, Done.
3. Pick a service, choose contact, enter a fake phone like `+251 900 555 000`, tick consent, Send. A code like `QC-1234` appears.
4. `/dashboard`, PIN `2468`: your request is there. Change its status.
5. `/status?code=QC-1234` shows the progress and history. Demo codes QC-1001 to QC-1006 also work.
6. Leave quickly (or Escape twice) returns to the calendar.

## 5. Team access over Wi-Fi

Teammates do not need Docker. On Arwa's laptop run `ipconfig` and copy the Wi-Fi IPv4 address. Allow Node.js through Windows Firewall (Private and Public). Teammate creates `frontend/.env.local` with one line:

```
API_TARGET=http://ARWA-IP:4000
```

then restarts `npm run dev`. Check from a phone: `http://ARWA-IP:4000/api/health` must show `{"ok":true}`. Keep Arwa's laptop awake and plugged in.

## 6. Reset the demo data (before recording the video)

```powershell
docker compose down -v
docker compose up -d
cd backend
npm run seed
npm run seed:demo
```

Restart `npm run dev` afterwards.

## Common problems

| Problem | Fix |
| --- | --- |
| `port 5433 already used` | Change `5433` to `5434` in `docker-compose.yml` and in `backend/.env`, then `docker compose up -d` |
| `ECONNREFUSED` in the backend | Docker Desktop is not running or the DB is not `healthy` yet |
| `password authentication failed` | `.env` and `docker-compose.yml` must both use `compass_dev_pw`; run `docker compose down -v` and start again |
| `EADDRINUSE` on 4000 | Old backend still running; close old terminals or set `PORT=4001` in `backend/.env` |
| Website shows the API error text | Backend not running, or wrong `API_TARGET` |
| Scripts disabled in PowerShell | `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` |
| No Docker | Use a free Neon database and paste its connection string as `DATABASE_URL` in `backend/.env` |
