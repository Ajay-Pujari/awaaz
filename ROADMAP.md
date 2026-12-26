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

## Day 2 — Dec 26 — Core loop + Building push (in progress)
- [x] Multi-note **Family Digest Studio** at `/` (record/upload up to 6 notes, speaker labels, per-note language).
- [x] Saaras v4 `mode: "translate"` for every note; added Odia (`od-IN`) → all 10 Indian languages + English.
- [x] `/api/digest`: **Sarvam 105B** (`sarvam-105b`, JSON mode) writes title, digest, highlights, questions.
- [x] `/api/digest`: **Mayura** (`mayura:v1`, `formal`) translates the spoken script into the listener's language, with graceful English fallback.
- [x] `/api/speak`: **Bulbul v4 Flash** (`bulbul:v4-flash`, 11 language personas) voices the digest → audio player, WAV download, share.
- [x] End-to-end test in all 11 languages with real API (all 200 OK); `npm run build` + `npm run lint` pass.
- [x] README + ROADMAP updated for Day 2; commit + push (streak day 2).
- [x] **Deploy to Vercel:** live at https://awaaz-chi-dun.vercel.app — add `SARVAM_API_KEY` in Vercel env vars and redeploy to activate APIs, then re-test the full loop.
- [ ] **Submit Update form** with live URL + products used → claim **Building** (+20).
- [ ] **Record 60–90 s demo video** (phone or screen: 2 notes → digest → Hindi/Tamil audio) and add to update (+10).
- [ ] **Post on 5 channels** tagging `@SarvamAI`, `@SarvamForDevs`, `#SarvamYearEndHackathon`; submit each via Add a social post (+4 each, up to 20).
- [ ] **Fill feedback form** https://tally.so/r/EqK2bo with the Luma email (+10).
- [ ] Wait for product re-review (Saaras → 105B → Bulbul → Mayura) to update points from 10 → 35.

## Day 3 — Dec 27 — Make it a family habit
- [ ] Family circle: create a family, join by invite code, save members + listener language.
- [ ] Persist digests (Supabase or lightweight storage) so the listener can replay past updates.
- [ ] Reply flow: listener records a voice reply → Saaras → translated back to the sender.
- [ ] Morning/evening scheduled digest reminder concept (even manual "send today's digest" link).
- [ ] Deploy updated build, post 5 more, keep streak.
- [ ] Candidate extra product: **Sarvam Prism** (clean up/format transcripts) or **Sarvam Dictate** (typed notes).

## Day 4 — Dec 28 — Depth + demo
- [ ] Add 1–2 meaningful Sarvam products (e.g. Token Factory / Voice Agents check-in call / Prism).
- [ ] Record a polished 2–3 min demo video with a real multilingual family story.
- [ ] Update README with live URL, demo video, screenshots, architecture and product table.
- [ ] Post 5 more; keep streak.

## Day 5 — Dec 29 — Harden + submit early
- [ ] Incognito + second-device QA on the live link; fix blockers only.
- [ ] Repo audit: public, no secrets, README setup accurate, products visible, live link works.
- [ ] Post 5 more (before 12 AM IST), keep streak day 5 (+15 bonus).
- [ ] Verify all posts approved + feedback form done.
- [ ] Final submission with repo, live URL, demo video, description.

## Points tracker (projected)

| Area | Max | Now (after Day 1 review) | Target after Day 2 actions | Target Day 5 |
| --- | --- | --- | --- | --- |
| Stage | 50 | 10 (Started) | 30 (Building) | 50 (Shipped) |
| Products | 70 | 10 (Saaras) | 35 (Saaras, 105B, Bulbul, Mayura) | 45–55 |
| Streak | 40 | 5 | 10 | 40 (5 days + 15 bonus) |
| Languages + live + demo + README | 45 | 25 | 45 | 45 |
| Project score | 50 | 24 | 24–40 (re-review) | 44+ |
| Posts (5/day × 4 × 5 days) | 100 | 0 | 20 | 60–100 |
| Feedback | 10 | 0 | 10 | 10 |
| **Total** | **365** | **74** | **174–190** | **294–350** |

Daily non-negotiables: **commit before midnight IST**, **post before noon**, **submit each post link**, and keep the live link working.
