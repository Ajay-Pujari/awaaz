<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Sarvam AI (project notes)

Before writing or changing code that calls Sarvam AI, read
https://docs.sarvam.ai/api/developer-tools/build-with-ai.md and follow its
"Instructions for AI agents".

- Use the official `sarvamai` JavaScript SDK (already installed) and read the key
  from `SARVAM_API_KEY`; never hard-code it. Only call it from server code.
- Models: `saaras:v4` (speech-to-text), `sarvam-105b` (chat, `/v2/chat/completions`),
  `bulbul:v4-flash` (TTS, needs a valid persona `speaker`).
- STT REST limit is 30 seconds. Auth uses the `api-subscription-key` header
  (handled by the SDK). Odia is `od-IN` for STT/TTS/translation.
- Docs are available as Markdown by appending `.md` to any docs.sarvam.ai URL.
  Check the endpoint page before relying on a parameter; do not guess.
