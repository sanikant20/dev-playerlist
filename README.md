# SafarFM

Pure **Hindi, Nepali & Bhojpuri** audio for every ride. Load one or many YouTube playlists, pick your mood ambience, track your auto-generated **Most Played** playlist, and let the atmospheric visuals react to the music — moving horizon, drifting particles, rain, and a glowing vinyl-style player.

## Features

- 🎵 **YouTube Music-style discovery** — on-screen language chips and quick-pick mix cards for Hindi, Nepali and Bhojpuri; search all of YouTube (or filter to music category 10) via YouTube Data API v3
- 🎲 **Random start & shuffle** — each session starts on a different song with shuffle-on, repeat modes, a shuffled bag, and a full queue view
- 📂 **Offline playback** — bundled demo tracks plus import your own MP3/WAV files into browser storage; plays with no internet connection
- ▶️ **Visible official player** — YouTube IFrame Player stays on screen (≥200×200) per YouTube API Terms of Service
- 🎚️ **Custom controls** — play/pause, seek ±10s, progress bar, music volume, and ambience volume
- 🎵 **Multiple YouTube playlists** — set as many playlist IDs as you want; pick one or play them all from the toolbar
- 🎛️ **Ambient sound engine** — Rain, Engine Hum, Wind, Birds, Café, Calm Drone, or Auto-cycling, generated live with the Web Audio API
- 🌄 **Reactive background** — animated sky, parallax horizon, road motion, and floating particles that respond to the playing state
- 💿 **Music-reactive player** — spinning cover art, audio pulse glow, and a 5-bar visualizer overlay
- 🌧️ **Weather toggles** — switch between day/night scenery with an animated rain overlay
- 🪟 **Glassmorphism UI** — shared `theme/` with glass components, glowing sliders, and hover animations
- 📊 **Live stats** — session clock, listener count, and stream temperature

## Tech Stack

| Layer      | Tech                                                        |
| ---------- | ----------------------------------------------------------- |
| Frontend   | React 18, Vite, Material-UI (MUI), React Query, react-youtube |
| Backend    | Node.js, Express, YouTube Data API v3                       |
| Styling    | MUI `sx` + CSS-in-JS keyframes, HTML5 Canvas                |
| Realtime   | Socket.io (dependencies installed — see roadmap)            |

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── server.js                 # Express app entry
│   │   ├── controllers/              # playlist + stats handlers
│   │   ├── routes/                   # /api/playlists, /api/playlist, /api/stats
│   │   ├── services/youtube.service.js  # YouTube API client (pagination + batching)
│   │   └── data/demo-playlist.js     # fallback when no API key
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/client.js             # axios client
    │   ├── hooks/                    # playlists, stats, ambient audio, player
    │   ├── components/               # DynamicBackground, PlayerBar, controls...
    │   ├── theme/                    # glass + animation design system
    │   └── audio/ambientEngine.js    # Web Audio ambience
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- A **YouTube Data API key** (from [Google Cloud Console](https://console.cloud.google.com/apis/credentials))

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env`:

```env
YOUTUBE_API_KEY=your_api_key
YOUTUBE_PLAYLIST_ID=PLAYLIST_ID_1,PLAYLIST_ID_2   # comma-separated for multiple
```

Run the dev server (nodemon):

```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # Vite dev server on http://localhost:5173
```

The Vite dev server proxies `/api` to the backend on port 5000.

### Single-server mode (production)

The backend serves the built frontend from `frontend/dist`:

```bash
cd frontend && npm run build
cd ../backend && npm start        # everything on http://localhost:5000
```

## API

| Method | Endpoint                                | Description                                   |
| ------ | --------------------------------------- | --------------------------------------------- |
| GET    | `/api/health`                           | Health check                                  |
| GET    | `/api/playlists`                        | All configured playlists with their tracks    |
| GET    | `/api/playlists?playlistIds=ID1,ID2`    | Override playlist selection                   |
| GET    | `/api/playlist`                         | Merged tracks across all playlists            |
| GET    | `/api/playlist/youtube-playlist/:id`    | Fetch a single playlist by ID                 |
| GET    | `/api/search?q=...`                     | Search up to 50 YouTube videos per page (`musicOnly=true` for category 10) |
| GET    | `/api/categories`                       | Indian & Nepali language/mood categories       |
| GET    | `/api/discover?category=hindi`          | Random fresh mix (category optional)           |
| GET    | `/api/stats`                            | Session stats                                 |

Without a `YOUTUBE_API_KEY`, playlist endpoints return the demo playlist and `/api/discover` returns 503. Offline tracks still work.

### Offline tracks

- Bundled demo audio lives in `frontend/public/audio/` with entries in `library.json` (add your own files and manifest entries there).
- In the app, open **Search → Offline Library → Add files** to import MP3/WAV/OGG/M4A files. They are stored in IndexedDB on your device and play without internet.

### YouTube limits to know

- The IFrame player streams online only and cannot cache YouTube songs for offline playback.
- Per YouTube's API Terms of Service the embedded player remains visible on screen (≥200×200 px).
- A free YouTube Data API key has a 10,000 unit/day quota; each `/api/search` or `/api/discover` call costs 100 units (~100 searches/day). Playback itself uses no search quota.
- Only **one** API key is needed: the YouTube IFrame Player API requires no key.

## Deployment

Recommended: **Render.com** (free tier) as a single Node web service.

1. Push this repo to GitHub.
2. Render → **New Web Service** → connect your repo.
3. Build command:
   ```
   cd frontend && npm ci && npm run build && cd ../backend && npm ci
   ```
4. Start command:
   ```
   cd backend && npm start
   ```
5. Add env vars: `YOUTUBE_API_KEY`, `YOUTUBE_PLAYLIST_ID`.

Because the backend serves the built frontend, a single Render URL runs the whole app.

## Roadmap

- [ ] Socket.io presence (live "passengers onboard" counter) — deps installed, integration pending
- [ ] Persist last played song across reloads

## License

MIT
