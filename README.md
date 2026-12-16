# sihat

## ElevenLabs voice (optional)

The call can use ElevenLabs instead of the phone's own voice:

- **Speech-to-text:** ElevenLabs Scribe (`POST /v1/speech-to-text`, model `scribe_v2`, language `uz` / `ru` / `en`). Each answer is recorded with MediaRecorder and sent after a 1.3 s pause.
- **Text-to-speech:** `POST /v1/text-to-speech/{voice_id}` — `eleven_v3` for Uzbek, `eleven_flash_v2_5` for Russian and English. Played with the Web Audio API.

Open the **ElevenLabs voice** panel next to the phone, paste an API key and switch it on. The key stays in that browser only (localStorage) and is never in this repository. If ElevenLabs fails (wrong key, no credits, no internet) the call switches to the phone's voice automatically.

For production, the key should live on a server that hands the app short-lived single-use tokens instead.

## Live agent (default)

Calls run on an ElevenLabs Agent (`agent_6201m9ywe1j9fe0spjc493k2yh2t`) over WebRTC with `@elevenlabs/client`: streamed speech, about a second per answer, and the patient can interrupt at any time — the agent stops and continues from what was said. No API key is stored in the app.

The agent decides; the app does what needs clinic data through three client tools:

- `find_slots(specialty, urgent)` — earliest free times at the chosen clinic
- `book_slot(slot_id)` — books, adds reminders and the visit
- `transfer_to_operator(reason, symptoms)` — emergencies, serious or suspicious symptoms, and cases where the right doctor isn't obvious (e.g. back pain) go to a person

If the agent can't connect, the call continues on Sihat's built-in voice. The panel next to the phone switches between Live agent, Scribe + voice (API key) and Phone voice.

## Telegram Mini App

Sihat opens inside Telegram from [@sihat_appbot](https://t.me/sihat_appbot) — the bot's menu button launches this same page as a Mini App. Inside Telegram the app goes full screen, uses the patient's Telegram language and first name, Telegram's Back button and location access, and keeps the presenter tools behind the "⏱ Demo" badge.

### Bot (welcome message)

`bot/bot.mjs` answers in the chat (Uzbek only): /start sends the welcome message with an "Sihat ilovasini ochish" button, /yordam a short help. It runs on GitHub Actions (`.github/workflows/telegram-bot.yml`) with long polling and needs one repository secret: **TELEGRAM_BOT_TOKEN**. Inside Telegram the app itself is Uzbek; the call can be held in Uzbek, Russian or English.

### Moving the agent to another ElevenLabs account

`agent/sihat-agent.json` holds the whole agent (prompt, tools, voices, languages, turn-taking). With an API key that has **ElevenLabs Agents: Write**, create the three tools (`POST /v1/convai/tools`), then the agent (`POST /v1/convai/agents/create`) with their ids in `tool_ids`; add the library voices Dilzoda and Marina to the account first. Put the new agent id in `SIHAT_AGENT_ID` (src/eleven.ts).
