# SecAcademy

Free, gamified cybersecurity learning platform. Kelompok 7: Aminah Kaitlyn Latifah, Lion Lim, Muhammad Fariz Alfaresa, Muhammad Raffi Wahyu Ramadhani.

```
secacademy/
├── backend/    Express + MongoDB API (port 5000)
├── frontend/   React + Vite + Tailwind (port 5173)
└── package.json  scripts that run both together
```

## Requirements

- Node.js 20.19 or newer (22 LTS recommended)
- MongoDB: a local MongoDB Community Server, or a free MongoDB Atlas cluster
  (on Atlas, allow your IP under Network Access)

## First-time setup

```bash
npm install          # installs root, backend and frontend dependencies
```

Then create the two settings files:

- `backend/.env`: copy `backend/.env.example` and fill in `MONGO_URI` and `JWT_SECRET`
- `frontend/.env`: copy `frontend/.env.example` (the defaults work for local development)

## Run in development

```bash
npm run dev
```

This starts the backend and the frontend together in one terminal. Open http://localhost:5173.
Press Ctrl+C once to stop both.

Run only one side with `npm run dev:backend` or `npm run dev:frontend`.

## Demo data for the leaderboard

```bash
npm run seed          # adds 18 demo accounts with XP from 0 to 14,250
npm run seed:remove   # deletes them again (only @demo.secacademy.io accounts)
```

All demo accounts use the password `demo12345`, e.g. log in as `zerodayzara@demo.secacademy.io`.
Running `npm run seed` again is safe: it updates the same accounts instead of adding duplicates.

## Run in production (one server, one port)

```bash
npm run build        # builds the frontend into frontend/dist
npm start            # backend serves the API and the built site on port 5000
```

Open http://localhost:5000.
