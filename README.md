# Awaaz — Family Voice Bridge

> **Hackathon track:** Call Family More · Sarvam AI Year-End Hackathon (Dec 25–30, 2026)

Awaaz helps families stay close across distances and languages. Members send voice notes in the language they are comfortable in; the people they love hear **one warm daily digest, translated and spoken aloud in their own language** — no typing, no reading, no language barrier.

- **Live app:** https://awaaz-chi-dun.vercel.app
- **Demo page (chapters + captions):** https://awaaz-chi-dun.vercel.app/demo
- **Demo video (2:52, 1080p):** https://awaaz-chi-dun.vercel.app/demo/awaaz-demo.mp4
- **Demo captions (SRT / WebVTT):** `awaaz-demo.srt` · `awaaz-demo.vtt` under `/demo/`
- **Try the sample family in one tap:** https://awaaz-chi-dun.vercel.app/?sample=1#studio
- **Launch post (LinkedIn):** https://www.linkedin.com/posts/ajay-pujari-55913b378_sarvamyearendhackathon-voiceai-indianlanguages-share-7542659158970548225-dht7/
- **Day 3 post (X):** https://x.com/ajaypujari0/status/2136906897206989068
- **Day 4 posts (X):** [2:52 demo launch](https://x.com/ajaypujari0/status/2137403481829093592) · [pipeline](https://x.com/ajaypujari0/status/2137403842555990520) · [Telugu digest](https://x.com/ajaypujari0/status/2137403973678318018) · [Kannada voice reply](https://x.com/ajaypujari0/status/2137404178532327554) · [Prism triage](https://x.com/ajaypujari0/status/2137404383059149142)
- **Repo:** https://github.com/Ajay-Pujari/awaaz

<p align="center">
  <img src="marketing/linkedin-card.png" alt="Awaaz promo card — voice notes go in, one warm voice digest comes out" width="460" />
</p>

## Demo video — Pujari family, live on the app (2:52)

[![Watch the Awaaz demo video](public/demo/awaaz-demo-poster.png)](https://awaaz-chi-dun.vercel.app/demo/awaaz-demo.mp4)

The whole loop is recorded live on https://awaaz-chi-dun.vercel.app against the real Sarvam APIs — no mock data and no hand-edited app UI.

- **Story:** the Pujari family — Amma and Nannamma speak Telugu, Chinni speaks Kannada. One tap on the family circle fills the studio.
- **Amma's Telugu note** (Saaras → English) and **Chinni's Kannada note** (Saaras → English) join **one digest**: **Sarvam Prism** reads the room (tone "Good news", urgent 3%, care 0.9/2), **Sarvam 105B** writes it, **Mayura** translates it into Telugu, **Bulbul v4 Flash** speaks it aloud to Nannamma.
- **Nannamma replies by voice in Telugu.** Saaras brings her reply to English, Mayura carries it into **Kannada** for Chinni, and Bulbul voices it. The digest + reply are saved in "Saved on this device".
- **Captions:** English voiceover throughout, plus native-script **Telugu** and **Kannada** captions with an English translation line while the app audio plays. The SRT and WebVTT sidecars sit beside the video, a poster frame is at `public/demo/awaaz-demo-poster.png`, and the **`/demo` page** plays the clip with native captions switched on and 7 clickable chapters.
- **Demo page:** `/demo` embeds the 2:52 video with a WebVTT caption track (`default`), seven chapter buttons that seek the player and highlight as it plays (0:00 story · 0:14 the family · 0:38 Amma's Telugu note · 0:59 Prism reads the room · 1:35 the Telugu digest · 2:16 Nannamma's Kannada reply · 2:36 what ran live), MP4/SRT downloads, an honest "what actually ran" list, and a one-click **Open the sample family in Awaaz** button (`/?sample=1#studio`) so a visitor can run the real loop without recording anything.
- **Live artifacts from the take:** 3 `saaras:v4` calls (Amma's note, Chinni's note, Nannamma's reply), 1 Prism-triaged `sarvam-105b` digest, 2 Mayura translations (digest to Telugu, reply to Kannada), 2 `bulbul:v4-flash` voices, 1 saved digest and 1 saved Kannada reply. `public/demo/` holds the MP4, SRT and poster.

## What works today

- **One-tap Pujari family sample:** a **Try the sample family** banner on an empty studio fills the family circle (Amma · Telugu, Nannamma · Telugu, Chinni · Kannada) and adds the two recorded sample notes, with Nannamma picked as the listener. Opening `/?sample=1` (the link used by the demo page's **Open the sample family in Awaaz** button) loads the same sample automatically and scrolls to the studio; the `sample` query param is removed afterwards with `history.replaceState`.
- **Typed notes:** no microphone? Type a note in any language, pick the speaker and language, and add it to the digest alongside voice notes and parsed documents. Each note is labelled with its source (voice, Sample, Dictate, Document AI or Typed).
- **Two ways to add a voice note — translate or tidy:**
  - **Saaras v4 translates** the clip to English for the digest (`mode: "translate"`), or
  - **Dictate tidies it in the speaker's own language:** `POST /api/dictate` sends the clip to `client.dictate.transcribe()` with `mode: "transcribe"` and `style.preset: "clean"`. It removes fillers and false starts, adds punctuation and returns the native-language note (e.g. Telugu or Kannada script) instead of translating it. The speaker, listener and family-circle names are passed as Dictate **vocabulary**, so a misheard "రోహన్" becomes "Rohan" (live-tested: `corrections: [{ heard: "రోహన్", wrote: "Rohan", source: "vocabulary" }]`). Then 105B reads the family's own words.
- **Ask your archive (Token Factory · EmbeddingGemma 2):** saved digests are embedded on the server with `POST https://api.sarvam.ai/v2/embeddings` (`model: "embeddinggemma-2"`, 768-dim vectors, doc prefix `title: … | text: …`, query prefix `task: search result | query: …`), called through the SDK's authenticated `client.fetch()` passthrough because `sarvamai@1.1.25` has no embeddings resource yet. Questions like "When did someone mention exams?" are ranked by cosine similarity and open straight into the studio (live test: correct exam digest ranked #1 at 0.80).
- **Document AI reads a prescription, lab report or notice:** `POST /api/document` starts a `client.docAi.parse()` (Sarvam Vision, `output_format: "md"`) job, polls `docAi.getStatus()` until it completes, and flattens `docAi.getResults()` reading-order blocks into text. The parsed text joins the digest as a "Document AI · parsed" note, so 105B can include what the medicine strip, report or school notice actually says (live-tested on a PNG poster: job completed in ~4.7 s, 1 page, readable text returned).
- **Sarvam Prism triage:** before Sarvam 105B writes a word, **Prism** reads three calibrated questions about the family's notes — how urgent they are, what tone the news carries and how much care the listener needs. The read shows on the digest as triage chips and guides the 105B prompt (an urgent note leads with the important news and a "call now" nudge).
- **Multi-note family studio:** add up to 6 voice notes (record ≤30 s in the browser or upload WAV/MP3/M4A/WebM/OGG), each labelled with who is speaking.
- **Saaras v4 listens & translates:** every note is spoken in any of **10 Indian languages + English (India)** and comes back as English text for the digest, with the detected language.
- **Sarvam 105B writes the digest:** a title, a short warm spoken digest, highlights and 2–3 caring questions to ask next.
- **Mayura translates the digest** into the listener's language (native script, `formal` mode for clean, natural reading; falls back to English with a clear notice if translation fails).
- **Bulbul v4 Flash voices the digest** with a per-language speaker persona, plays it in the browser, lets you download the WAV or share the text.
- **Voice reply loop:** the listener answers back by voice — record or upload a reply in their own language (≤30 s). **Saaras** brings it to English, **Mayura** carries it into the family's language and **Bulbul** voices it. Replies are saved with the digest and can be replayed with "Hear it in …".
- **Family circle (this browser):** add up to 10 family members with the language each speaks, then tap **Speak** or **Listen** on a member to fill the studio in one go. **Copy invite link** packs the circle into a `/?join=…` link so another device can join the same family (kept in that browser's `localStorage`, never on a server).
- **Saved digests:** every digest is auto-saved on this device (up to 12). Open & replay a past digest in the listener's language, search the archive by meaning, delete it, and keep its replies.
- **Quick single-note transcriber** at `/transcribe` (Saaras `transcribe` or `translate` mode).
- **10 Indian languages:** Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Punjabi, Odia — plus English (India).
- **Finished edges:** shared header and footer across `/`, `/demo` and `/transcribe`; an editorial landing page on warm paper (`#f6f4ee`) — Instrument Serif hero, browser-framed 2:52 demo poster, the studio, the 8-step Sarvam pipeline and three plain-spoken notes on privacy, storage and source — with flat stone/indigo surfaces instead of gradient marketing panels; branded icon set, web manifest, Open Graph and Twitter share cards, `sitemap.xml`, `robots.txt`; friendly error boundary (`retry()`), 404 page and global error page; reduced-motion-safe contrast and keyboard focus rings throughout.

## Sarvam products used

| Product | Status | Model / endpoint | What it does in Awaaz |
| --- | --- | --- | --- |
| **Saaras v4** — Speech-to-text | ✅ Working | `saaras:v4` via `speechToText.transcribe()` | Turns each voice note and each voice reply into English text (`mode: "translate"`), auto-detecting the spoken language |
| **Sarvam Prism** — Triage / structured read | ✅ Working | `sarvam-prism` via `decisions.create()` | Asks three calibrated questions (urgent people-problem vs routine, tone, care score 0–2) about the notes before 105B writes; guides the prompt and shows on the digest |
| **Sarvam 105B** — Chat | ✅ Working | `sarvam-105b` via `chat.completionsV2()` (`/v2/chat/completions`) | Reads all notes (and the Prism read) and writes the warm family digest, highlights and questions as structured JSON |
| **Mayura** — Translation | ✅ Working | `mayura:v1` via `text.translate()` | Translates the English digest into the listener's language, and the listener's reply back into the family's language (native script) |
| **Bulbul v4 Flash** — Text-to-speech | ✅ Working | `bulbul:v4-flash` via `textToSpeech.convert()` | Speaks the localized digest and the localized voice reply aloud with a language-specific speaker persona |
| **Dictate** — Native-language note tidy-up | ✅ Working | `dictate-v1-2026-11-11` via `dictate.transcribe()` (`/v2/dictate`) | Second "add note" path: cleans a voice note in its own language with punctuation, filler removal and a family-name vocabulary; `corrections` are shown in the API response |
| **Token Factory** — Embeddings | ✅ Working | `embeddinggemma-2` via `client.fetch("https://api.sarvam.ai/v2/embeddings")` | Embeds saved digests and the user's question (768-dim vectors, task prefixes) to power "Ask your archive" semantic search ranked by cosine similarity |
| **Document AI** — Document parsing (Sarvam Vision) | ✅ Working | `sarvam-vision-v1` via `docAi.parse()` → `docAi.getStatus()` → `docAi.getResults()` (`/doc-ai/v1/job/parse`, `/status`, `/results`) | Parses an uploaded prescription, lab report or notice (image/PDF) into text blocks in reading order and adds it as a digest note |

All eight calls go through the official [`sarvamai`](https://www.npmjs.com/package/sarvamai) JavaScript SDK (`1.1.25`) from server-side Route Handlers only. Prism probabilities are calibrated reads, not facts; if Prism fails the digest still returns without triage. Dictate falls back to the raw transcript when its clean-up step is unavailable (`degraded`), and archive search runs over at most 12 saved digests per search. Document AI uploads are processed by Sarvam and never written to disk by the app.

## Verified before shipping (Dec 28)

- `npm run lint` and `npm run build` pass on Next.js 16.5.3; routes built: `/api/dictate`, `/api/digest`, `/api/document`, `/api/reply`, `/api/search`, `/api/speak`, `/api/transcribe`.
- Live on Vercel: home page 200, `/demo/awaaz-demo.mp4` 200 `video/mp4` (21,641,009 bytes), poster 200.
- **Dictate** against the production build (`note-te.wav`, `te-IN`, names `Nannamma`, `Chinni`, `Rohan`): HTTP 200 in ~9.9 s of audio, finished Telugu note, `corrections: [{ heard: "రోహన్", wrote: "Rohan", source: "vocabulary" }]`, `degraded: null`.
- **Archive search** against the production build (3 sample digests, question "When did Chinni talk about exams?"): HTTP 200, exam digest ranked #1 at 0.8043, others 0.6658 / 0.6147; re-verified on the live Vercel deployment (0.8067 vs 0.6621).
- **Dictate and archive search on the live Vercel deployment:** both HTTP 200; live Dictate returned `corrections: [{ heard: "రోహన్", wrote: "Rohan", source: "vocabulary" }]`.
- **Document AI** against the production build (`awaaz-demo-poster.png`, `en-IN`): HTTP 200, job completed in ~4.7 s, 1 page, readable text blocks returned; also verified through the deployed `/api/document` route.
- **Demo take** recorded live: 3 Saaras calls, 1 Prism-triaged 105B digest, 2 Mayura translations, 2 Bulbul voices, zero console errors.
- **End-product QA on the final local production build (Dec 28, `next start -p 3100`, headless Edge via Playwright):**
  - `npm run lint` + `npm run build` pass; 19 routes built, including `/demo`, `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image.png`, `/twitter-image.png`, `/icon.svg`.
  - All 12 static endpoints (`robots.txt`, `sitemap.xml`, `manifest.webmanifest`, OG/Twitter PNGs, icons, `.vtt`, `.srt`) return 200 with the right content types; `/`, `/demo` and `/transcribe` each expose a canonical URL, `og:image` + alt, `twitter:image`, manifest and theme colour.
  - Home: hero poster loads; no horizontal overflow at 1440, 820 or 390 px. Typed note adds and removes cleanly. **Try the sample family** loads the Pujari circle (Amma `te-IN`, Chinni `kn-IN`, Nannamma `te-IN`), 2 sample notes and Nannamma as listener; **Create digest & voice note** returns a Prism "Good news" read, a 105B title, native Telugu script, a Bulbul audio player and a saved digest in ~12 s.
  - Same session: archive search finds the saved digest (74% match); Nannamma's Telugu reply → Kannada text + English gloss + Bulbul audio + saved reply; Dictate tidies the Telugu note; Document AI adds a parsed note. (On this second run Document AI returned a shorter OCR line for the busy poster than in the earlier take — upstream OCR variance, the note path still works.)
  - `/demo`: 172.08 s 1920×1080 video with poster, WebVTT track loaded in `showing` mode (38 cues, starts with `WEBVTT`), 7 chapter buttons, clicking "Prism reads the room" seeks to 0:59 and highlights the chapter; **Open the sample family in Awaaz** lands on `/#studio` and auto-loads the sample (2 notes, roster, Nannamma).
  - `/transcribe` shows the shared header/footer and back link; an unknown URL returns HTTP 404 with the friendly 404 page and working links; the mobile header shows only brand + primary pill (no wrapped pills), full nav at 1440 px. The only console error across the run was the intentional 404 navigation.
- **Live mobile pass (Dec 29, production deploy, 390×844 touch, Edge headless):** 17/17 checks passed — home, sample → live Telugu digest + Bulbul audio in ~10 s, `/demo` chapter seek + captions, `/transcribe`, 404; zero horizontal overflow on every page and no unexpected console errors.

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

1. Build your **family circle** (family name + members and the language each speaks); tap **Speak** or **Listen** on a member to fill the studio in one go. Or tap **Copy invite link** and open the link on another device to carry the circle there.
2. Record or upload a voice note for each family member (e.g. Mummy, Papa, Rohan) and press **Add this note to the digest** (Saaras translates it to English) — or **Tidy in original language · Dictate** to keep the note in its own language, cleaned up with family names spelled your way.
3. Enter who is listening (e.g. Dadi) and pick their language.
4. Press **Create digest & voice note** — Prism triage chips, the digest and its spoken audio appear on the right (and the digest is saved in this browser for replay).
5. Play the audio, download the WAV, or share the digest text.
6. In the **Reply loop** box, record or upload the listener's reply in their language — it comes back localized in the family's language, voiced by Bulbul, and saved with the digest.
7. Once you have saved digests, use **Ask your archive** (Token Factory · EmbeddingGemma 2) to search them by meaning and open the best match.

> **Never commit `.env.local`.** It is already ignored by git. Share only `.env.example`.

### Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint

## How it works

```text
Browser — FamilyDigestStudio (+ FamilyCircle, VoiceReplyPanel, SavedDigests)
   │ 1. POST /api/transcribe  (multipart: file, languageCode, mode=translate)
   ▼
Next.js Route Handler ──► SarvamAIClient.speechToText.transcribe()
   │                        model: saaras:v4, mode: translate
   │  ◄── { transcript (English), languageCode (detected), requestId }
   │
   │ 2. POST /api/digest  { recipientName, recipientLanguage, familyName, notes: [{ speaker, text, languageCode }] }
   ▼
Next.js Route Handler ──► SarvamAIClient.decisions.create()
   │                        model: sarvam-prism  (3 calibrated questions: urgent, tone, care)
   │  ◄── { answers }  →  triage { urgent, urgentProbability, tone, toneLabel, careScore, careLabel }
   │
   │                     SarvamAIClient.chat.completionsV2()
   │                        model: sarvam-105b, response_format: json_object
   │                        (system prompt is shaped by the triage read)
   │  ◄── { title, digest, highlights, questions }  (English)
   │
   │                     SarvamAIClient.text.translate()
   │                        model: mayura:v1, mode: formal, target: listener's language
   │  ◄── { translated_text (native script) }
   │  → { ...digest, scriptLocalized, triage } to the browser → auto-saved in localStorage
   │
   │ 3. POST /api/speak  { text, languageCode }
   ▼
Next.js Route Handler ──► SarvamAIClient.textToSpeech.convert()
   │                        model: bulbul:v4-flash, speaker: per-language persona
   │  ◄── { audioBase64 (WAV), speaker, requestId }
   │
   │ 4. POST /api/reply  (multipart: file, languageCode, targetLanguageCode)
   ▼
Next.js Route Handler ──► speechToText.transcribe()   model: saaras:v4, mode: translate  → replyEnglish
   │                  ──► text.translate()            model: mayura:v1 → replyLocalized (target = family's language)
   │  ◄── { replyEnglish, replyLocalized, scriptLanguageCode, detectedLanguageCode, translated, translateWarning }
   │
   │ 5. POST /api/speak  { text: replyLocalized, languageCode: scriptLanguageCode }  → reply voiced by Bulbul
   │
   │ 6. POST /api/dictate  (multipart: file, languageCode, names JSON)   [optional note path]
   ▼
Next.js Route Handler ──► SarvamAIClient.dictate.transcribe()
   │                        model: dictate-v1, mode: transcribe, style.preset: clean,
   │                        vocabulary: [{ word: family name }]
   │  ◄── { text (tidied native note), transcript, corrections, degraded, languageCode }
   │  → added as a note labelled "Dictate · tidied <language>" and read by 105B in step 2
   │
   │ 7. POST /api/search  { query, documents: [{ id, title, text }] }   [Ask your archive]
   ▼
Next.js Route Handler ──► SarvamAIClient.fetch("https://api.sarvam.ai/v2/embeddings")
   │                        model: embeddinggemma-2, input: [doc prefixes..., query prefix]
   │  ◄── 768-dim vectors  → cosine similarity → ranked [{ id, score }]
   │
   │ 8. POST /api/document  (multipart: file, languageCode)   [prescription / report / notice]
   ▼
Next.js Route Handler ──► SarvamAIClient.docAi.parse()       model: sarvam-vision-v1, output_format: md
   │                  ──► docAi.getStatus(jobId)  (poll every 1.5 s, up to 32 times)
   │                  ──► docAi.getResults(jobId) → blocks sorted by reading_order → plain text
   │  ◄── { text, jobId, status, pages }
   ▼
Browser — plays the digest and the reply, keeps up to 12 digests + the family circle in localStorage
```

### API routes

| Route | Method | Input | Output |
| --- | --- | --- | --- |
| `/api/transcribe` | POST (multipart) | `file`, `languageCode`, `mode` (`transcribe` \| `translate`) | `transcript`, `languageCode`, `languageProbability`, `requestId` |
| `/api/dictate` | POST (multipart) | `file` (≤30 s, ≤10 MB), `languageCode` (`unknown` to auto-detect), `names` (JSON array of family names → vocabulary) | `text` (tidied native note), `transcript`, `languageCode`, `model`, `degraded`, `corrections[]` (`heard`, `wrote`, `source`), `usage`, `requestId` |
| `/api/digest` | POST (JSON) | `recipientName`, `recipientLanguage`, `familyName` (optional), `notes[]` (`speaker`, `text`, `languageCode`) | `title`, `digest`, `highlights`, `questions`, `scriptEnglish`, `scriptLocalized`, `scriptLanguageCode`, `translated`, `triage` (`urgent`, `urgentProbability`, `tone`, `toneLabel`, `toneProbability`, `careScore`, `careLabel`, `careMax`, `model`), request IDs |
| `/api/reply` | POST (multipart) | `file`, `languageCode` (`unknown` to auto-detect), `targetLanguageCode` | `replyEnglish`, `replyLocalized`, `scriptLanguageCode`, `targetLanguageCode`, `detectedLanguageCode`, `detectedLanguageLabel`, `translated`, `translateWarning`, request IDs |
| `/api/speak` | POST (JSON) | `text`, `languageCode` | `audioBase64` (WAV), `mimeType`, `speaker`, `requestId` |
| `/api/search` | POST (JSON) | `query` (≤300 chars), `documents[]` (`id`, `title`, `text`; up to 12) | `query`, `model` (`embeddinggemma-2`), `provider` (`sarvam-token-factory`), `results[]` (`id`, `score` cosine similarity) |
| `/api/document` | POST (multipart) | `file` (image/PDF, ≤10 MB), `languageCode` (`unknown` → Document AI default `indic`) | `text` (blocks in reading order, ≤5,500 chars), `jobId`, `status`, `language`, `pages`, `requestId` |

### Limits & safety

- The API key stays on the server (read only in Route Handlers via `SARVAM_API_KEY`); error responses never include it.
- Saaras REST accepts clips **up to 30 seconds**; the UI caps voice notes and voice replies at 30 s and uploads at 15 MB. `/api/digest` accepts up to 8 notes, 1,800 characters each, 6,000 characters total.
- Bulbul receives up to 2,400 characters per request; Mayura receives up to 1,000 characters, so the spoken script is trimmed to fit at sentence boundaries. Voice replies are clipped to 2,400 characters.
- Audio is never written to disk by the app. Notes and generated audio live only in the browser tab; refreshing clears the unsaved studio state. The **family circle** (`awaaz.roster.v1`) and **saved digests** (`awaaz.digests.v1`, max 12) are kept in this browser's `localStorage` only — nothing is sent to a server to store them. Invite links carry the roster in the URL (`/?join=…`).
- If Mayura fails, the digest still returns in English with a visible notice and is voiced in English rather than failing the whole loop. The reply loop does the same: it returns `translated: false` with `translateWarning` and voices the English reply.
- If Sarvam Prism fails, `/api/digest` still returns the digest with `triage: null`; the Prism read is a calibrated triage hint (default `URGENT_THRESHOLD = 0.75`), not a medical judgment.
- **Dictate** accepts clips up to 30 s and 10 MB; `/api/dictate` passes at most 24 family names (40 chars each, de-duplicated) as vocabulary. No audio is stored. If Dictate's finishing step is unavailable, `degraded` is set and the raw transcript is used as the note.
- **Token Factory archive search** only embeds text the browser already holds (≤12 saved digests, ≤4,000 chars each) and the user's question; nothing is stored server-side. The SDK has no embeddings resource yet, so `/api/search` uses the SDK's authenticated passthrough (`client.fetch`) to the absolute `/v2/embeddings` URL. Scores are cosine similarities, shown as a rough "% match" rather than a calibrated probability.
- **Document AI** accepts images and PDFs up to 10 MB in `/api/document`; the job is polled for up to ~48 s (`maxDuration = 60`) and the parsed text is capped at 5,500 characters before it joins the digest notes (the digest route caps total note text at 6,000 characters). Send the document's language in the "They speak in" selector for best OCR accuracy; "Auto-detect" leaves Document AI's default `indic` setting. Failed or rejected jobs return HTTP 422 with a friendly message.
- An empty reply transcript returns HTTP 422 with a friendly "Saaras didn't catch any words" error; unsupported languages and missing files return HTTP 400 before any Sarvam call.

## Project structure

```text
awaaz/
├─ public/
│  ├─ demo/
│  │  ├─ awaaz-demo.mp4        # 2:52 live demo (Telugu + Kannada captions)
│  │  ├─ awaaz-demo.srt        # Captions sidecar (SubRip)
│  │  ├─ awaaz-demo.vtt        # WebVTT track for the HTML5 player
│  │  └─ awaaz-demo-poster.png # Poster frame
│  ├─ icons/                   # 192 / 512 / maskable / apple-touch icons
│  ├─ awaaz-icon.svg           # Brand mark
│  └─ favicon-32.png
├─ src/
│  ├─ app/
│  │  ├─ api/
│  │  │  ├─ transcribe/route.ts   # Saaras v4 speech-to-text (+ translate mode)
│  │  │  ├─ dictate/route.ts      # Dictate: tidy a note in its own language with family-name vocabulary
│  │  │  ├─ digest/route.ts       # Sarvam Prism triage + 105B digest + Mayura translation
│  │  │  ├─ reply/route.ts        # Listener voice reply: Saaras translate → Mayura to family language
│  │  │  ├─ search/route.ts       # Token Factory EmbeddingGemma 2 semantic archive search
│  │  │  ├─ document/route.ts     # Document AI (Sarvam Vision) parse job → text note
│  │  │  └─ speak/route.ts        # Bulbul v4 Flash speech (digest + reply)
│  │  ├─ demo/page.tsx            # 2:52 demo page: chaptered player + captions + "Try it yourself"
│  │  ├─ transcribe/page.tsx      # Single-note transcriber
│  │  ├─ error.tsx                # Route error boundary (Next 16 retry prop)
│  │  ├─ global-error.tsx         # Root error boundary
│  │  ├─ not-found.tsx            # Friendly 404
│  │  ├─ icon.svg                 # Favicon/app icon (file convention)
│  │  ├─ opengraph-image.png      # 1200×630 share card (+ .alt.txt)
│  │  ├─ twitter-image.png        # 1200×630 Twitter card (+ .alt.txt)
│  │  ├─ manifest.ts              # Web app manifest
│  │  ├─ robots.ts                # robots.txt
│  │  ├─ sitemap.ts               # sitemap.xml (static, constant date)
│  │  ├─ globals.css              # Tailwind v4 + theme
│  │  ├─ layout.tsx               # Metadata, viewport, fonts
│  │  └─ page.tsx                 # Landing page + family digest studio
│  ├─ components/
│  │  ├─ FamilyDigestStudio.tsx   # Multi-note → digest → audio → saved digests UI (voice, Dictate, Document AI, typed, sample)
│  │  ├─ FamilyCircle.tsx         # Family roster, Speak/Listen quick-fill, invite link
│  │  ├─ VoiceReplyPanel.tsx      # Record/upload reply → localized reply → Bulbul replay
│  │  ├─ SavedDigests.tsx         # Past digests kept in this browser (open & replay, search archive, delete)
│  │  ├─ DemoPlayer.tsx           # HTML5 video + WebVTT captions + 7 clickable chapters
│  │  ├─ SiteHeader.tsx           # Shared header (home / demo / transcribe contexts)
│  │  ├─ SiteFooter.tsx           # Shared footer
│  │  └─ TranscribeStudio.tsx     # Single-note recorder UI
│  ├─ hooks/
│  │  └─ use-audio-recorder.ts    # MediaRecorder hook capped at 30 s
│  └─ lib/
│     ├─ languages.ts             # 10 Indian languages + English, speaker personas
│     ├─ awaaz-types.ts           # Digest, triage, reply, roster types
│     ├─ awaaz-store.ts           # localStorage stores (useSyncExternalStore) + invite codec + sample seeding
│     ├─ audio-utils.ts           # Time formatting, mime picking, base64 → Blob
│     ├─ site.ts                  # Site URLs, pipeline steps, Pujari sample, demo chapters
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
- [x] **Day 2 — Core loop:** Saaras translate + Sarvam 105B digest + Mayura translation + Bulbul voice in 10 Indian languages + English; live on Vercel.
- [x] **Day 3 — Family habit:** Sarvam Prism triage, family circle with invite link, saved digests, and the voice reply loop (Saaras → Mayura → Bulbul).
- [x] **Day 4 — Depth:** 2:52 live demo video with Telugu + Kannada captions, SRT and poster; demo link in the app header; README demo + proof section.
- [x] **Day 4 — More Sarvam depth:** Dictate tidy native-language notes (family-name vocabulary), Token Factory (EmbeddingGemma 2) "Ask your archive" semantic search, and Document AI parsing for prescriptions/reports/notices; 5 fresh X posts submitted to the hackathon wall.
- [x] **Day 5 — End-product polish (`661aef3`, live):** editorial pass (warm paper, Instrument Serif + Geist, plain-spoken copy), `/demo` page with a chaptered video player and WebVTT captions, one-tap Pujari family sample with `/?sample=1` deep link, typed notes, shared header/footer, branded icons + web manifest + Open Graph/Twitter cards, `sitemap.xml` + `robots.txt`, `error.tsx` / `not-found.tsx` / `global-error.tsx`, and full metadata; Playwright QA passed on the production build and the Vercel deploy was verified.
- [x] **Day 5 — Share + update:** 5 fresh X posts with live screenshots (demo page, sample family, digest + Kannada reply, 8 APIs, shipped build) and a LinkedIn post, all submitted to the wall; leaderboard update sent with 8 products and `/demo` as the demo link.
- [x] **Day 5 — Final LinkedIn post:** shared the submitted project with the live hero screenshot, all 8 Sarvam products, demo/sample/repo links and the hackathon tags: https://www.linkedin.com/feed/update/urn:li:activity:7543571174765805570/ (submitted to the hackathon wall, 200).
- [x] **Day 5 — Final submission (Dec 29, 12:17 PM IST):** Sarvam posted the final submission form on Discord at 12:04 PM IST (`https://tally.so/r/GeLR4p`). Submitted as Ajay Pujari (solo), track **Call Family More**, with the live link, `/demo` video (2:52, Telugu + Kannada captions), public repo, all 8 Sarvam products, all 10 Indian languages and a no-login sample-family walkthrough. Tally confirmed: "Your project is in. Thank you for building with us. We can't wait to try it."

See [ROADMAP.md](./ROADMAP.md) for the scoring plan.

## License

MIT © 2026 Ajay Pujari
