# sihat

## ElevenLabs voice (optional)

The call can use ElevenLabs instead of the phone's own voice:

- **Speech-to-text:** ElevenLabs Scribe (`POST /v1/speech-to-text`, model `scribe_v2`, language `uz` / `ru` / `en`). Each answer is recorded with MediaRecorder and sent after a 1.3 s pause.
- **Text-to-speech:** `POST /v1/text-to-speech/{voice_id}` — `eleven_v3` for Uzbek, `eleven_flash_v2_5` for Russian and English. Played with the Web Audio API.

Open the **ElevenLabs voice** panel next to the phone, paste an API key and switch it on. The key stays in that browser only (localStorage) and is never in this repository. If ElevenLabs fails (wrong key, no credits, no internet) the call switches to the phone's voice automatically.

For production, the key should live on a server that hands the app short-lived single-use tokens instead.
