# Awaaz — 5-Day Hackathon Roadmap

**Track:** Call Family More · **Stack:** Next.js 16 + Tailwind v4 + Sarvam AI (`sarvamai` SDK), Supabase + Vercel from Day 2–3.
**Target:** 100/100 points + a demo that wins the track.

Golden rules:
1. Commit every day before ~11 pm IST (3 pts/day, up to 15).
2. Three Sarvam products in committed code: `Saaras` + `Sarvam 105B` + `Bulbul`.
3. One stretch feature max, and only after the core loop works.

## Day 1 — Skeleton + first Sarvam call → Started (5/25)
- [x] Public repo, Next.js scaffold, `.env.example`, README, license.
- [x] Record/upload ≤30s audio → `/api/transcribe` → Saaras v4 transcript.
- [ ] Add real `SARVAM_API_KEY` locally, test, push public repo, deploy placeholder. *(your step today)*

## Day 2 — Core loop → 3 Sarvam products (30/30)
- [ ] Saaras: transcribe + translate incoming notes.
- [ ] Sarvam 105B: warm daily digest + 2–3 questions to ask next.
- [ ] Bulbul v4 Flash: speak the digest in the recipient's language.
- [ ] Family create/join with invite code; voice reply through the same pipeline.
- [ ] Supabase auth/DB/storage + guardrails (60s cap, retries, caching).

## Day 3 — Ship live + Post #1 → Building (15/25) + 10 share
- [ ] Deploy to Vercel; fix storage/CORS; test on a phone.
- [ ] Seed a demo family + "Try the demo" button.
- [ ] Polish record → digest → play (and reply) UI.
- [ ] Record 60–90s clip, publish social post #1, save URL.

## Day 4 — Harden + assets → feedback (10) + Post #2 (10)
- [ ] Regression test production; fix blockers only.
- [ ] Pick at most one stretch: reply flow / scheduled digest / Voice Agents check-in call.
- [ ] 2–3 min demo video + final README (setup, architecture, products used, links).
- [ ] Publish social post #2; fill Sarvam product feedback form with registered email.

## Day 5 — Submit early → Shipped (25/25)
- [ ] Incognito + second-device QA.
- [ ] Repo audit: public, README works, no secrets, 3 products visible.
- [ ] Verify posts + feedback form.
- [ ] Submit Call Family More track only (repo, live URL, demo video, description).
- [ ] Final commit → 5/5 streak.

## Points tracker

| Item | Max | Locked by |
| --- | --- | --- |
| Progress (Started 5 → Building 15 → Shipped 25, not additive) | 25 | Day 1 / 3 / 5 |
| Build with Sarvam (10 × 3 products) | 30 | Day 2 |
| Build streak (3 × 5 days) | 15 | Days 1–5 |
| Share (2 posts) | 20 | Day 3 + 4 |
| Product feedback | 10 | Day 4 |
| **Total** | **100** | **Day 5** |
