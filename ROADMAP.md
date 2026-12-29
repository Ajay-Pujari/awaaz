# Awaaz — Hackathon Plan & Scoring Tracker

**Track:** Call Family More · **Event:** Sarvam AI Year-End Hackathon, Dec 25–30, 2026 (12 AM IST Dec 25 → 12 AM IST Dec 30)
**Stack:** Next.js 16 + Tailwind v4 + `sarvamai` SDK + Vercel

## How scoring actually works (official rules)

| Area | Points | Notes |
| --- | --- | --- |
| **Stage** | Started 10 → Building 30 → Shipped 50 | Latest stage kept. Started = public repo calling ≥1 Sarvam API. Building = core feature works (live link **or** demo clip shows it). Shipped = final submission + README setup + working link or demo. Update via the page's **Update** form. |
| **Sarvam products** | **10 each** for first 3 products, **5 each** after | 11 listed products; a product counts once it is genuinely used in the public repo / demo. Shambhavi showed 70 pts = all 11 products (3×10 + 8×5). |
| **Daily build streak** | 5/day, max 5 days + 15 bonus | Commit quietly every single day Dec 25–29. A 5/5 streak = 25 + 15 = 40. |
| **Languages** | 2 per Indian language, up to 10 Indian languages = 20 | Show real support for each of the 10 languages in the repo/demo. |
| **Live link** | 10 | Working deployed URL. |
| **Demo video** | 10 | A clip showing the core loop working. |
| **README** | 5 | Setup + what it does + Sarvam products. |
| **Project score** | 0–50 (review) | 10 each for: Does it work? · Sarvam depth · Usefulness · Originality · Polish. Worth 90% of the final decision. |
| **Social posts** | 4 each, up to 5/day = 20/day | X/LinkedIn/Instagram/Threads/YouTube/Facebook/Bluesky/Reddit/Medium/DEV/Hashnode. Tag `@SarvamAI` + `@SarvamForDevs`, `#SarvamYearEndHackathon`, then submit each link via the **Add a social post** form on the hackathon page. |
| **Feedback form** | 10 once | https://tally.so/r/EqK2bo — use the email registered on Luma. |

**Where Ajay stood after Day 1:** 74 → Stage Started 10 · Saaras 10 · Streak 5 · 10 languages + README 25 · Project score 24/50 · Posts 0 · Feedback 0.
**Where Ajay stood after Day 2 (11:50 pm IST, Dec 26):** 137 pts · rank 674 · Stage Building · 4 products (Sarvam 105B, Saaras, Bulbul, Mayura) · 2 build days · 0 approved posts yet. LinkedIn launch post (+4) and Tally feedback (+10) submitted, pending review from 8 AM IST Dec 27.
**Where Shambhavi stood after Day 2:** 249 → Building 30 · 11 products 70 · Streak 10 · 10 languages + live + demo + README 45 · Project score 44/50 · 10 approved posts 40 · Feedback 10.

## Gap → what closes it

| Gap (Shambhavi − Ajay, Dec 26) | Points | How Awaaz closes it |
| --- | --- | --- |
| Products: 1 vs 11 | +60 | Saaras, 105B, Bulbul, Mayura already in code → 35 pts after review. Prism, Token Factory, Dictate, Voice Agents, Document AI, Content Studio, Cowork are candidates for later days (+5 each). |
| Posts: 0 vs 10 | +40 | Post daily in the morning so reviews land before 12 AM IST. Max 5/day = 20/day. |
| No live link, no demo video | +20 | Deploy today, record a 60–90 s clip today. |
| Stage: Started vs Building | +20 | Submit the Update form with the live link + demo → Building (30). |
| Project score: 24 vs 44 | +20 | Deploy working demo, stronger README, real family value story, polish. |
| Feedback form unfilled | +10 | Fill Tally form with the Luma-registered email. |
| Streak: Day 1 vs Day 2 | +5 | Commit and push today (Dec 26). |

## Day 1 — Dec 25 — Started ✅
- [x] Public repo, Next.js scaffold, `.env.example`, README, MIT license.
- [x] Record/upload ≤30 s audio → `/api/transcribe` → Saaras v4 transcript, live-tested with real key.
- [x] Pushed public repo (`8a1c59b`), stage **Started** claimed on leaderboard (74 pts).

## Day 2 — Dec 26 — Core loop + Building push ✅
- [x] Multi-note **Family Digest Studio** at `/` (record/upload up to 6 notes, speaker labels, per-note language).
- [x] Saaras v4 `mode: "translate"` for every note; added Odia (`od-IN`) → all 10 Indian languages + English.
- [x] `/api/digest`: **Sarvam 105B** (`sarvam-105b`, JSON mode) writes title, digest, highlights, questions.
- [x] `/api/digest`: **Mayura** (`mayura:v1`, `formal`) translates the spoken script into the listener's language, with graceful English fallback.
- [x] `/api/speak`: **Bulbul v4 Flash** (`bulbul:v4-flash`, 11 language personas) voices the digest → audio player, WAV download, share.
- [x] End-to-end test in all 11 languages with real API (all 200 OK); `npm run build` + `npm run lint` pass.
- [x] README + ROADMAP updated for Day 2; commit + push (streak day 2).
- [x] **Deploy to Vercel:** live at https://awaaz-chi-dun.vercel.app — add `SARVAM_API_KEY` in Vercel env vars and redeploy to activate APIs, then re-test the full loop.
- [x] **Submit Update form** with live URL + products used → leaderboard shows **Building** (137 pts, 4 products reviewed).
- [x] **LinkedIn launch post** published (`@SarvamAI`, `@SarvamForDevs`, `#SarvamYearEndHackathon`) + submitted via Add a social post → pending review (+4).
- [x] **Fill feedback form** https://tally.so/r/EqK2bo with the Luma email → submitted (pending review, +10).
- [ ] **Record 60–90 s demo video** (phone or screen: 2 notes → digest → Hindi/Tamil audio) and add to update (+10).
- [ ] **Post on 4 more channels** (X, Instagram, Threads, DEV etc.) tagging `@SarvamAI`, `@SarvamForDevs`, `#SarvamYearEndHackathon`; submit each via Add a social post (+4 each, up to 20/day).

## Day 3 — Dec 27 — Make it a family habit ✅ (code committed `cc3acbc`)
- [x] **Sarvam Prism triage** in `/api/digest`: `decisions.create({ model: "sarvam-prism" })` with 3 calibrated questions — `urgent` (new/worsening health problem or accident vs routine care), `tone` (good_news / care / plans / everyday), `care` (score 0–2, "Just a quick update" → "Needs a caring follow-up"). Triage shapes the 105B system prompt, returns as `triage`, shows as chips on the digest; Prism failure → `triage: null`, digest continues.
- [x] **Voice reply loop:** `/api/reply` (multipart `file`, `languageCode`, `targetLanguageCode`) → Saaras v4 `translate` → English → Mayura into the family's language (English fallback + `translateWarning`) → `/api/speak` voices it. `VoiceReplyPanel` records/upload ≤30 s reply, defaults target to the family's language, "Hear it in …" replay, replies saved with the digest.
- [x] **Family circle** in the browser: family name + up to 10 members (name + language), **Speak / Listen** quick-fill, **Copy invite link** (`/?join=<base64url>`) with join banner on the other device; stored in `localStorage` (`awaaz.roster.v1`), no server.
- [x] **Saved digests** in the browser (`awaaz.digests.v1`, up to 12): auto-save on create, open & replay, delete, replies kept; hydrated with `useSyncExternalStore` so server render stays clean.
- [x] Real-key API tests: Prism triage normal vs urgent notes (urgent prob 0.054 vs 0.964; care 0.995 vs 1.225), reply Hindi→Tamil, auto-detect Tamil→Hindi, English, validation (400/422). Local Playwright QA: roster, note upload, digest, reply, replay, reload persistence, invite join in fresh context, malformed invite ignored — zero console errors.
- [x] `npm run build` + `npm run lint` pass; README + ROADMAP updated for Day 3; commit + push (streak day 3, `cc3acbc`).
- [x] Deploy verified on live https://awaaz-chi-dun.vercel.app (Vercel auto-deploy of `cc3acbc`): Prism triage normal 2.6% vs urgent 97.2% urgent; `/api/reply` auto-detect Tamil → Hindi + Bulbul voice 200; full Playwright UI flow (roster → note → digest → reply → reload → replay → invite join in a fresh context) passes with zero console errors.
- [x] Sent "Send an update" form (~00:45 IST, Dec 27): registered email, Ajay Pujari, team Lucky's Logic, repo `https://github.com/Ajay-Pujari/awaaz`, live `https://awaaz-chi-dun.vercel.app`, products **Sarvam 105B, Sarvam Prism, Saaras, Bulbul, Mayura / Sarvam Translate** (5) → "We've got your update", pending review (reviews resume 8 AM IST Dec 27). Demo video and Discord left blank (not available yet).
- Leaderboard at ~00:50 IST Dec 27 (before review): 137 pts · rank 688 · Building · 4 products · 2 build days · 0 approved posts (Day 3 update, Prism, LinkedIn post and feedback are pending).
- [x] **X post** published from @ajaypujari0 with a Day 3 screenshot of the digest + reply panel: https://x.com/ajaypujari0/status/2136906897206989068 (`@SarvamAI`, `@SarvamForDevs`, `#SarvamYearEndHackathon`) + submitted via Add a social post → "We've got your post", pending review (+4).
- [ ] Post 4 more today (up to 5 posts/day count; X is the only logged-in channel right now) tagging `@SarvamAI`, `@SarvamForDevs`, `#SarvamYearEndHackathon`; submit each via Add a social post.
- [ ] Morning/evening scheduled digest reminder — still concept only, not built (skipped for now).
- [ ] Demo video still pending (carried from Day 2).

## Day 4 — Dec 28 — Depth + demo
- [x] Record a polished **2:52 live demo video** (1440×810 viewport → 1080p, 25 fps): Pujari family story, **Telugu primary + Kannada secondary**, English voiceover, native-script **Telugu/Kannada captions with an English translation line**, intro + outro cards with QR code. One continuous headless-Edge take on the live app with real API calls (2 note transcriptions, 1 Prism-triaged 105B digest, 2 Mayura translations, 2 Bulbul voices, 1 Kannada reply); only two Saaras spinner waits were trimmed in the edit.
- [x] Publish demo assets in `public/demo/` (`awaaz-demo.mp4` 21.6 MB, `awaaz-demo.srt`, `awaaz-demo-poster.png`) and add **"Watch 2:52 demo"** to the app header.
- [x] README: demo section with poster, story, live artifacts, SRT link, product-call flow; roadmap updated.
- [x] `npm run build` + `npm run lint`; commit + push (streak day 4).
- [x] Submit the demo video through **Send an update** (~09:52 IST, products: 105B, Prism, Saaras, Bulbul, Mayura) → "We've got your update", pending review (reviews ~3 h; demo +10, project score).
- [x] **Dictate** (`/api/dictate`, `dictate.transcribe()`, `mode: "transcribe"`, `style.preset: "clean"`, family-name `vocabulary`): "Tidy in original language · Dictate" note path in the studio. Live-tested local + Vercel: Telugu note tidied, `corrections: [{ heard: "రోహన్", wrote: "Rohan", source: "vocabulary" }]`.
- [x] **Token Factory** (`/api/search`, EmbeddingGemma 2 via `client.fetch("https://api.sarvam.ai/v2/embeddings")`, 768-dim, task prefixes): "Ask your archive" semantic search in `SavedDigests`. Live-tested local + Vercel: exam question ranked the exam digest #1 (0.80 vs 0.66).
- [x] **Document AI** (`/api/document`, `docAi.parse()` → `getStatus()` → `getResults()`, `sarvam-vision-v1`, `output_format: "md"`): "Upload document (image or PDF)" adds parsed text as a "Document AI · parsed" note. Local test: PNG poster → 1 page, readable blocks in ~4.7 s.
- [x] Submitted update with **7 products** (+ Dictate, Token Factory) (~10:00 IST Dec 28) → "We've got your update", pending review; commit `f9fdc5d` pushed; live Vercel home + `/api/search` + `/api/dictate` verified.
- [x] Commit `477760c` pushed: Document AI route + UI + README; update submitted with **8 products** (adds Document AI); live `/api/document` verified on Vercel (HTTP 200, 8.5 s, readable text from PNG poster).
- [x] Playwright UI smoke test on the production build (`day4-depth-qa.js`): Dictate upload → "Dictate · tidied Telugu" note; Document AI upload → "Document AI · parsed" note; archive search → exam digest ranked #1 at 81% (others 71%, 66%); zero console errors.
- [x] **5 fresh X posts** today (Dec 28), each with a real demo frame/poster, required tags + hashtag, submitted via Add a social post ("We've got your post"):
  1. 2:52 demo launch (poster): https://x.com/ajaypujari0/status/2137403481829093592
  2. Pipeline explainer (digest frame): https://x.com/ajaypujari0/status/2137403842555990520
  3. Telugu digest spotlight (Telugu caption frame): https://x.com/ajaypujari0/status/2137403973678318018
  4. Kannada voice-reply loop (Kannada caption frame): https://x.com/ajaypujari0/status/2137404178532327554
  5. Prism triage 3% vs 97% (Prism reading frame): https://x.com/ajaypujari0/status/2137404383059149142
- [ ] Check board after reviews land (~13:00+ IST): demo +10, Day 4 streak +5, 5 X posts (+4 each), pending Day 3 X post (+4), 8 products (40 → 55), project score re-review.

### Dec 28 night → Dec 29 — End-product build (committed `661aef3`, pushed, live)
- [x] **`/demo` page** (`src/app/demo/page.tsx` + `DemoPlayer.tsx`): 2:52 HTML5 video with the WebVTT caption track on by default (38 cues), 7 clickable chapters that seek + highlight as it plays, MP4/SRT downloads, "what actually ran" artifact list, and **Open the sample family in Awaaz** → `/?sample=1#studio`.
- [x] **One-tap sample family:** "Try the sample family" banner on an empty studio seeds the family circle + 2 notes + Nannamma as Telugu listener; `/?sample=1` auto-loads it on mount and strips the query param. Typed notes + source badges (Sample / Dictate / Document AI / Typed) in the studio.
- [x] **Shared chrome + pages:** `src/lib/site.ts` single source of truth (links, 8-step pipeline, sample, chapters); `SiteHeader`/`SiteFooter` across `/`, `/demo`, `/transcribe`; landing page rewritten; `/transcribe` copy refreshed ("Single-note transcriber · Saaras v4", back link).
- [x] **Realism pass (after midnight, Dec 29):** dropped the pastel gradient blobs, pill-heavy nav and marketing filler; rebuilt the UI like a shipped product — warm paper `#f6f4ee`, Instrument Serif display type (Geist body), flat stone borders, browser-framed demo poster with a plain URL bar, 8-step pipeline ledger, three notes on privacy/storage/source, quieter studio header with no duplicated headline, restyled `/demo`, `/transcribe`, 404 and error pages, refreshed OG/Twitter card in the new type. Re-ran lint, build and the full Playwright QA suite (0 failed checks).
- [x] **Brand + metadata:** `icon.svg`, `public/awaaz-icon.svg`, `favicon-32.png`, `icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`; `manifest.ts`; `opengraph-image.png` / `twitter-image.png` (1200×630) with `.alt.txt`; `robots.ts`, `sitemap.ts` (constant date, static); full metadata + viewport theme colour in `layout.tsx`; explicit `og:image`/`twitter:image` on `/demo` + `/transcribe`.
- [x] **Resilience:** `error.tsx` (`retry()` per Next 16 API), `global-error.tsx`, `not-found.tsx`.
- [x] **QA:** `npm run lint` + `npm run build` pass; final Playwright run on `next start -p 3100` — live sample → digest → Telugu audio, archive search, Kannada voice reply, Dictate, Document AI, `/demo` video + captions + chapters + CTA, `/transcribe`, 404, metadata/OG/sitemap/robots/manifest, no overflow at 390/820/1440 px. Fixed a mobile header bug where pill `inline-flex` overrode `hidden` (only brand + primary pill now show at 390 px).
- [x] Committed `661aef3` "Day 5: editorial end-product pass, /demo player, sample family, icons + metadata" and pushed to `main` after midnight (00:19 IST Dec 29); Vercel auto-deploy verified live (home, `/demo`, manifest, sitemap, robots, VTT).

## Day 5 — Dec 29 — Harden + submit early
- [x] Repo audit: `Ajay-Pujari/awaaz` is public, only `.env.example` is tracked (no keys/secrets), README setup steps match the app, live link works, 8 Sarvam products visible in code/README.
- [x] Production deploy QA (headless Edge, 1440×900): editorial home, `/demo` video 172.08 s with 38 VTT cues + 7 chapters + sample CTA, sample → live digest → Telugu audio, archive search, Kannada voice reply, Dictate, Document AI, `/transcribe`, 404; no overflow, no unexpected console errors.
- [x] **Live mobile QA** (Dec 29, production deploy, 390×844 touch, Edge headless): **17/17 checks passed** — home, sample → live Telugu digest + Bulbul audio in ~10 s, `/demo` chapter seek + captions, `/transcribe`, 404; zero horizontal overflow, no unexpected console errors. Screenshots in gitignored `marketing/demo-shots/day5/mobile/`.
- [x] **5 fresh X posts** (Dec 29, ~00:45 IST), each with a live screenshot from https://awaaz-chi-dun.vercel.app, `@SarvamAI`, `@SarvamForDevs`, `#SarvamYearEndHackathon`, each submitted via Add a social post (all 200, pending review):
  1. `/demo` chaptered player: https://x.com/ajaypujari0/status/2137623435237044320
  2. One-tap Pujari sample family: https://x.com/ajaypujari0/status/2137623625390055489
  3. Live Telugu digest + Kannada voice reply: https://x.com/ajaypujari0/status/2137623723989696706
  4. Eight Sarvam APIs pipeline: https://x.com/ajaypujari0/status/2137623856307474857
  5. Day 5 shipped build + live/repo links: https://x.com/ajaypujari0/status/2137623987391979795
- [x] **LinkedIn post** published (replaces the earlier launch card): https://www.linkedin.com/feed/update/urn:li:activity:7543363230497202176/ — submitted to `/api/post` (200; 6th submission of the day, only 5/day count for points).
- [x] **Day 5 leaderboard update** sent (~00:49 IST Dec 29): email, name, team Lucky's Logic, Discord `ajaypujari.`, repo, live, video `https://awaaz-chi-dun.vercel.app/demo`, all 8 products → "We've got your update", pending review.
- [x] **Final submission (Dec 29, 12:17 PM IST):** Sarvam posted the final submission form in Discord #announcements at 12:04 PM IST (`https://tally.so/r/GeLR4p`, deadline Dec 29 11:59 PM IST / Dec 30 12:00 AM). Submitted through the Tally form: Ajay Pujari, ajaypujari170@gmail.com, solo, track **Call Family More**; project **Awaaz** with one-line pitch, problem, pipeline, all 8 Sarvam products, all 10 Indian languages checked; demo `https://awaaz-chi-dun.vercel.app/demo`, repo `https://github.com/Ajay-Pujari/awaaz`, live `https://awaaz-chi-dun.vercel.app`, no-login steps with `/?sample=1#studio`, social posts (LinkedIn + X demo launch); TTS feedback form answered No; all four public links confirmed 200 before submitting. Confirmation: **"Form submitted — Your project is in. Thank you for building with us. We can't wait to try it."** Screenshot in gitignored `marketing/demo-shots/day5/final-submission-confirmation.png`. Hourly Discord check automation deleted after confirmation.
- [x] **Final LinkedIn post (Dec 29, ~12:29 IST):** "Final submission is in ✅" with the live hero screenshot, all 8 Sarvam products, demo/sample/repo links and `@SarvamAI` `@SarvamForDevs` `#SarvamYearEndHackathon`: https://www.linkedin.com/feed/update/urn:li:activity:7543571174765805570/ — submitted to `/api/post` → 200 "We've got your post" (7th submission of the day; only 5/day count for points). Screenshot in gitignored `marketing/demo-shots/day5/final-linkedin-post-live.png`.
- [x] **Board check 09:08 IST Dec 29 (morning review done):** **274 pts, rank 271 of 6,427** (+40 from 234). st 30 (still Building — stage flip needs final submission), prods 55, **dp 40 (5 build days + 15 streak bonus)**, xp 45, qp 46, **pts 48 (12 posts approved — today's 5 X posts are in)**, cp 10. Leaders at 341 (Shipped 50, 11 products, 20 posts, 40 streak). Remaining upside on the board: stage +20 once the final submission is reviewed, project score up to +4, 3 unused products (+5 each) if genuinely integrated.
- [x] Product feedback form (Tally) — already approved on the board (`cp: 10`, counts once).
- Board snapshot ~00:40 IST Dec 29 (before Day 5 review): **234 pts, rank 443 of 6,427** — st 30 (Building), prods 55 (8 products approved), dp 20 (4 build days), xp 45 (10 languages, live, demo, README), qp 46/50, pts 28 (7 posts approved), cp 10. Leaders at 301 (Shipped 50, 11 products, 20 posts, full streak).

## Dec 28 morning gap analysis (live board 08:08 IST snapshot)

Ajay **165 pts** (rank 788 of 6,427) vs leader Swastik Biswas **301 pts** — 136 behind. Formula: `st + prods + dp + xp + qp + pts + cp`.

| Area | Ajay | Swastik | Gap | Why Ajay was low | What Dec 28 changed |
| --- | --- | --- | --- | --- | --- |
| Stage | 30 | 30 | 0 | Both Building; Shipped (50) needs final submission review | — |
| Products | 40 (5) | 70 (11) | **−30** | Only 5 integrated; extra products are +5 each | + Dictate, Token Factory, Document AI → **8 products = 55** (+15, pending review) |
| Build streak | 15 (3 days) | 20 (4 days) | **−5** | Day 4 commit not yet counted | Day 4 commits pushed (`e4b09b7`, `f9fdc5d`, `477760c`) → Day 4 +5, Day 5 + bonus pending |
| Languages/live/demo/README | 35 | 45 | **−10** | `demo: false` — no demo video existed | 2:52 Telugu+Kannada demo published + linked in README/header, update submitted ('demo' +10, pending) |
| Project score | 27/50 | 46/50 | **−19** | Thin proof/depth before; reviewers score Does it work / Sarvam depth / Usefulness / Originality / Polish | 8 products in code, live demo, Verified section, Playwright QA, README architecture + API tables → re-review triggered |
| Posts | 8 (2) | 80 (20) | **−72** | Never posted daily; max 5/day is a hard cap | 5 fresh X posts with real frames submitted (+20, pending); Day 3 post pending (+4). Max reachable by Dec 29 = 13 approved ≈ 52 |
| Feedback | 10 | 10 | 0 | — | — |
| **Total** | **165** | **301** | **−136** | | **Pending approvals worth ≈ +60–65 (products 15, demo 10, streak 5, posts 20+4, project lift)** |

## Points tracker (projected)

| Area | Max | After Day 1 | After Day 2 (live leaderboard) | Target after Day 3 | Target Day 5 |
| --- | --- | --- | --- | --- | --- |
| Stage | 50 | 10 (Started) | 30 (Building) | 30 (Building) | 50 (Shipped) |
| Products | 70 | 10 (Saaras) | 35 (Saaras, 105B, Bulbul, Mayura) | 40–45 (+ Prism 5) | 50–60 |
| Streak | 40 | 5 | 10 | 15 | 40 (5 days + 15 bonus) |
| Languages + live + demo + README | 45 | 25 | 35 + setup (live + README + languages; demo missing) | 35 | 45 (add demo video) |
| Project score | 50 | 24 | 24–30 (re-review) | 34–40 | 44+ |
| Posts (5/day × 4 × 5 days) | 100 | 0 | 4 pending (LinkedIn) | 8–20 | 60–100 |
| Feedback | 10 | 0 | 10 pending | 10 | 10 |
| **Total** | **365** | **74** | **137** | **~170–185** | **~300–355** |

Note: the after–Day 2 column is the live leaderboard total (137); the area rows are the visible inputs (products, build days, stage, pending items) and may not add up to the exact total. Daily non-negotiables: **commit before midnight IST**, **post before noon**, **submit each post link**, and keep the live link working.
