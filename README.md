# Awaaz — Family Voice Bridge

> **Hackathon track:** Call Family More · Sarvam AI New Year Hackathon

Awaaz helps families stay close across distances and languages. Members send voice notes in the language they are comfortable in; the people they love hear a warm daily digest in *their* language — no typing, no reading, no language barrier.

## What works today (Day 1)

- Record a voice note in the browser (up to 30 seconds) or upload an audio file.
- Transcribe it with **Saaras v4** (`saaras:v4`, REST speech-to-text) through the official `sarvamai` SDK.
- Auto-detect the spoken language, or pick from 10 Indian languages + English.
- Optional **Translate to English** mode using Saaras `mode="translate"`.
- Shows the transcript, detected language + confidence, and the Sarvam request ID.

## Sarvam products used

| Product | Status | What it does in Awaaz |
| --- | --- | --- |
| **Saaras v4** (Speech-to-text) | ✅ Working today | Turns voice notes into original-language text, or translates speech to English |
| **Sarvam 105B** (Chat) | 🔜 Day 2 | Summarises the family's notes into a warm daily digest + questions to ask next |
| **Bulbul v4 Flash** (Text-to-speech) | 🔜 Day 2 | Speaks the digest aloud in the listener's language |
| **Mayura / Sarvam Translate** | Optional | Text translation / transliteration for UI labels and digests |

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- `sarvamai` official JavaScript SDK (v1.1.25)
- Browser MediaRecorder API for voice capture

## Getting started

### Prerequisites
- Node.js 20+ (developed on Node 24)
- A Sarvam AI API key from [Indus → Key Management](https://indus.sarvam.ai/key-management)

### Setup

```bash
npm install
copy .env.example .env.local   # Windows (macOS/Linux: cp .env.example .env.local)
```

Open `.env.local` and replace the placeholder with your real key:

```env
SARVAM_API_KEY=your_real_key_here
```

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), allow microphone access, record up to 30 seconds, and press **Transcribe with Saaras**.

> **Never commit `.env.local`.** It is already ignored by git. Share only `.env.example`.

### Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint

## How it works (Day 1)

```text
Browser (MediaRecorder / file upload)
        │  POST /api/transcribe  (multipart: file, languageCode, mode)
        ▼
Next.js Route Handler  ──►  SarvamAIClient.speechToText.transcribe()
(src/app/api/transcribe/route.ts)        │
                                         ▼
                    Saaras v4 (POST https://api.sarvam.ai/speech-to-text)
                                         │
        ◄── { transcript, languageCode, languageProbability, requestId }
```

- The API key stays on the server (read only in the Route Handler).
- Audio is not written to disk by this app.
- The REST endpoint accepts clips **up to 30 seconds** in formats including WebM, WAV, MP3, M4A, OGG and FLAC. The UI enforces the 30-second cap and a 15 MB upload limit.

## Project structure

```text
awaaz/
├─ src/
│  ├─ app/
│  │  ├─ api/transcribe/route.ts   # Server-side Sarvam Saaras call
│  │  ├─ globals.css               # Tailwind v4 + theme
│  │  ├─ layout.tsx                # Metadata + fonts
│  │  └─ page.tsx                  # Landing page
│  └─ components/
│     └─ TranscribeStudio.tsx      # Record / upload / transcript UI
├─ .env.example                    # Safe template (no secrets)
├─ ROADMAP.md                      # 5-day build plan
└─ README.md
```

## Roadmap

- [x] **Day 1 — Started:** public repo, Saaras v4 voice note → transcript slice.
- [ ] **Day 2 — Core loop:** Saaras + Sarvam 105B digest + Bulbul spoken digest in the recipient's language; family invite codes.
- [ ] **Day 3 — Live:** deploy, demo family, share post #1.
- [ ] **Day 4 — Polish:** reply flow, demo video, README polish, feedback form, share post #2.
- [ ] **Day 5 — Submit:** final checks and submission.

See [ROADMAP.md](./ROADMAP.md) for details.

## License

MIT © 2026 Ajay Pujari
