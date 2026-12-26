# Awaaz — Family Voice Bridge

> **Hackathon track:** Call Family More · Sarvam AI Year-End Hackathon (Dec 25–30, 2026)

Awaaz helps families stay close across distances and languages. Members send voice notes in the language they are comfortable in; the people they love hear **one warm daily digest, translated and spoken aloud in their own language** — no typing, no reading, no language barrier.

- **Live app:** https://awaaz-chi-dun.vercel.app
- **Demo video:** _recording Dec 26 — add the link here once published_
- **Launch post (LinkedIn):** https://www.linkedin.com/posts/ajay-pujari-55913b378_sarvamyearendhackathon-voiceai-indianlanguages-share-7542659158970548225-dht7/
- **Repo:** https://github.com/Ajay-Pujari/awaaz

<p align="center">
  <img src="marketing/linkedin-card.png" alt="Awaaz promo card — voice notes go in, one warm voice digest comes out" width="460" />
</p>

## What works today (Day 2)

- **Multi-note family studio:** add up to 6 voice notes (record ≤30 s in the browser or upload WAV/MP3/M4A/WebM/OGG), each labelled with who is speaking.
- **Saaras v4 listens & translates:** every note is spoken in any of **10 Indian languages + English (India)** and comes back as English text for the digest, with the detected language.
- **Sarvam 105B writes the digest:** a title, a short warm spoken digest, highlights and 2–3 caring questions to ask next.
- **Mayura translates the digest** into the listener's language (native script, `formal` mode for clean, natural reading; falls back to English with a clear notice if translation fails).
- **Bulbul v4 Flash voices the digest** with a per-language speaker persona, plays it in the browser, lets you download the WAV or share the text.
- **Quick single-note transcriber** at `/transcribe` (Saaras `transcribe` or `translate` mode).
- **10 Indian languages:** Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Punjabi, Odia — plus English (India).

## Sarvam products used

| Product | Status | Model / endpoint | What it does in Awaaz |
| --- | --- | --- | --- |
| **Saaras v4** — Speech-to-text | ✅ Working | `saaras:v4` via `speechToText.transcribe()` | Turns each voice note into English text (`mode: "translate"`), auto-detecting the spoken language |
| **Sarvam 105B** — Chat | ✅ Working | `sarvam-105b` via `chat.completionsV2()` (`/v2/chat/completions`) | Reads all notes and writes the warm family digest, highlights and questions as structured JSON |
| **Mayura** — Translation | ✅ Working | `mayura:v1` via `text.translate()` | Translates the English digest into the listener's chosen language in native script |
| **Bulbul v4 Flash** — Text-to-speech | ✅ Working | `bulbul:v4-flash` via `textToSpeech.convert()` | Speaks the localized digest aloud with a language-specific speaker persona |

All four calls go through the official [`sarvamai`](https://www.npmjs.com/package/sarvamai) JavaScript SDK (`1.1.25`) from server-side Route Handlers only.

## Tech stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS v4
- `sarvamai` official JavaScript SDK (v1.1.25)
- Browser MediaRecorder API for voice capture
- Deploy target: Vercel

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

Open [http://localhost:3000](http://localhost:3000), allow microphone access, and:

1. Record or upload a voice note for each family member (e.g. Mummy, Papa, Rohan).
2. Enter who is listening (e.g. Dadi) and pick their language.
3. Press **Create digest & voice note** — the digest and spoken audio appear on the right.
4. Play the audio, download the WAV, or share the digest text.

> **Never commit `.env.local`.** It is already ignored by git. Share only `.env.example`.

### Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint

## How it works

```text
Browser — FamilyDigestStudio
   │ 1. POST /api/transcribe  (multipart: file, languageCode, mode=translate)
   ▼
Next.js Route Handler ──► SarvamAIClient.speechToText.transcribe()
   │                        model: saaras:v4, mode: translate
   │  ◄── { transcript (English), languageCode (detected), requestId }
   │
   │ 2. POST /api/digest  { recipientName, recipientLanguage, notes: [{ speaker, text, languageCode }] }
   ▼
Next.js Route Handler ──► SarvamAIClient.chat.completionsV2()
   │                        model: sarvam-105b, response_format: json_object
   │  ◄── { title, digest, highlights, questions }  (English)
   │
   ├─► SarvamAIClient.text.translate()
   │     model: mayura:v1, mode: formal, target: listener's language
   │  ◄── { translated_text (native script) }
   │
   │ 3. POST /api/speak  { text, languageCode }
   ▼
Next.js Route Handler ──► SarvamAIClient.textToSpeech.convert()
   │                        model: bulbul:v4-flash, speaker: per-language persona
   │  ◄── { audioBase64 (WAV), speaker, requestId }
   ▼
Browser — plays audio, download WAV, share digest
```

### API routes

| Route | Method | Input | Output |
| --- | --- | --- | --- |
| `/api/transcribe` | POST (multipart) | `file`, `languageCode`, `mode` (`transcribe` \| `translate`) | `transcript`, `languageCode`, `languageProbability`, `requestId` |
| `/api/digest` | POST (JSON) | `recipientName`, `recipientLanguage`, `notes[]` (`speaker`, `text`, `languageCode`) | `title`, `digest`, `highlights`, `questions`, `scriptEnglish`, `scriptLocalized`, `scriptLanguageCode`, `translated`, request IDs |
| `/api/speak` | POST (JSON) | `text`, `languageCode` | `audioBase64` (WAV), `mimeType`, `speaker`, `requestId` |

### Limits & safety

- The API key stays on the server (read only in Route Handlers via `SARVAM_API_KEY`); error responses never include it.
- Saaras REST accepts clips **up to 30 seconds**; the UI caps recording at 30 s and uploads at 15 MB. Server accepts up to 8 notes, 1,800 characters each, 6,000 characters total.
- Bulbul receives up to 2,400 characters per request; Mayura receives up to 1,000 characters, so the spoken script is trimmed to fit at sentence boundaries.
- Audio is never written to disk by the app. Notes and generated audio live only in the browser tab; refreshing clears them.
- If Mayura fails, the digest still returns in English with a visible notice and is voiced in English rather than failing the whole loop.

## Project structure

```text
awaaz/
├─ src/
│  ├─ app/
│  │  ├─ api/
│  │  │  ├─ transcribe/route.ts   # Saaras v4 speech-to-text (+ translate mode)
│  │  │  ├─ digest/route.ts       # Sarvam 105B digest + Mayura translation
│  │  │  └─ speak/route.ts        # Bulbul v4 Flash speech
│  │  ├─ transcribe/page.tsx      # Day 1 single-note transcriber
│  │  ├─ globals.css              # Tailwind v4 + theme
│  │  ├─ layout.tsx               # Metadata + fonts
│  │  └─ page.tsx                 # Family digest landing page
│  ├─ components/
│  │  ├─ FamilyDigestStudio.tsx   # Multi-note → digest → voice UI
│  │  └─ TranscribeStudio.tsx     # Single-note recorder UI
│  └─ lib/
│     ├─ languages.ts             # 10 Indian languages + English, speaker personas
│     └─ sarvam-server.ts         # Shared SDK client + friendly error mapping
├─ .env.example                   # Safe template (no secrets)
├─ ROADMAP.md                     # Build plan + scoring tracker
└─ README.md
```

## Deploy on Vercel

1. Push this repo to GitHub (already at `Ajay-Pujari/awaaz`).
2. In Vercel: **Add New → Project → Import** `Ajay-Pujari/awaaz`.
3. Under **Environment Variables**, add `SARVAM_API_KEY` with your Sarvam key (Production, Preview, Development).
4. Deploy, open https://awaaz-chi-dun.vercel.app, and run the full loop once on a phone.
5. After changing environment variables in Vercel, trigger a fresh redeploy so they take effect.

## Roadmap

- [x] **Day 1 — Started:** public repo, Saaras v4 voice note → transcript.
- [x] **Day 2 — Core loop:** Saaras translate + Sarvam 105B digest + Mayura translation + Bulbul voice in 10 Indian languages + English.
- [ ] **Day 3 — Live:** deploy on Vercel, demo family, demo video, daily update.
- [ ] **Day 4 — Depth:** family circle / saved digests, extra Sarvam product depth, README polish.
- [ ] **Day 5 — Submit:** final checks and submission.

See [ROADMAP.md](./ROADMAP.md) for the scoring plan.

## License

MIT © 2026 Ajay Pujari
