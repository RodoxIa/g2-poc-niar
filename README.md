# NIAR Assistant for Even Realities G2

An open-source, provider-neutral voice assistant for the Even Realities G2. Speak through the glasses, transcribe the audio, ask an LLM, and render a short answer on the 576×288 lens.

The project is a working reference implementation for developers building voice-in/lens-out experiences on Even Hub. It runs in the official simulator without glasses and can be packaged as an `.ehpk` for real hardware.

## What works

- G2 microphone PCM capture and silence-based utterance detection.
- Self-hosted Whisper-compatible speech-to-text bridge.
- Gemini, OpenAI, or Anthropic as interchangeable LLM providers.
- Short, language-aware answers shaped for the G2 display.
- Official Even Hub simulator workflow and headless automation hook.
- Input validation, request limits, privacy-preserving logs, tests, and CI.

Hardware validation and Even Hub store review are still pending. See the [roadmap](#roadmap).

## Architecture

```text
G2 microphone (PCM 16 kHz mono)
        │
        ▼
Even Hub app ──POST /stt──▶ Whisper-compatible STT
        │                         │
        │ transcript              │
        └────POST /ask─────────────┘
                  │
                  ▼
       command router + LLM provider
                  │
                  ▼
       concise text on the G2 lens
```

The repository has two independently runnable components:

- `glasses-app/`: Vite + TypeScript app using `@evenrealities/even_hub_sdk`.
- `backend/`: small Express bridge for STT, command routing, and LLM calls.

## Quick start

Requirements: Node.js 20+ and a Gemini, OpenAI, or Anthropic API key. The glasses app can be tested without physical hardware.

```bash
git clone https://github.com/RodoxIa/g2-poc-niar.git
cd g2-poc-niar

cd backend
cp .env.example .env
npm ci
npm test
npm start
```

In a second terminal:

```bash
cd glasses-app
cp .env.example .env.local
npm ci
VITE_SIM_TEXT_MODE=1 npm run dev
```

Open the Vite URL and use the simulator text field, or launch the official simulator:

```bash
npm run simulate
```

## Configuration

Backend variables:

| Variable | Purpose | Default |
|---|---|---|
| `LLM_PROVIDER` | `gemini`, `openai`, or `anthropic` | `gemini` |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` | Key for the selected provider | required |
| `WHISPER_URL` | HTTP endpoint accepting raw PCM and returning `{ "text": "..." }` | STT disabled |
| `MAX_PROMPT_CHARS` | Maximum prompt length | `200` |
| `RATE_LIMIT_PER_MIN` | Requests per minute per IP | `20` |
| `TRUST_PROXY_HOPS` | Trusted reverse-proxy hops | `1` |
| `CORS_ORIGIN` | Allowed web origin | `*` |

Glasses app variables:

| Variable | Purpose |
|---|---|
| `VITE_AGENT_URL` | Public URL of the backend bridge |
| `VITE_SIM_TEXT_MODE=1` | Enables text input when no microphone is available |

Never put provider keys in `VITE_*` variables: those are bundled into browser code.

## Test and build

```bash
(cd backend && npm ci && npm test && npm audit --omit=dev)
(cd glasses-app && npm ci && npm test && npm run build && npm audit)
```

Package for Even Hub:

```bash
cd glasses-app
npm run build
npx evenhub pack app.json dist -o niar-assistant.ehpk --sdk-ver 0.0.16
```

For physical G2 glasses, run `npx evenhub qr --url http://<your-ip>:5173` and scan the QR code in the Even Hub companion app.

## Privacy and security

Audio is forwarded only to the configured STT endpoint. Transcripts are sent only to the configured LLM provider. The backend deliberately logs metadata, not prompt or response content. Production operators should use HTTPS, set an explicit `CORS_ORIGIN`, keep API keys server-side, and publish their own privacy policy.

Please report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## Roadmap

- Validate audio capture, lifecycle, and rendering on physical G2 hardware.
- Publish the first beta through Even Hub.
- Add optional local/offline STT adapters.
- Add tested provider adapters and accessibility-focused lens layouts.
- Turn business-command stubs into opt-in integrations with explicit confirmation.

## Contributing

Bug reports, documentation improvements, provider adapters, tests, and hardware validation reports are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

[MIT](LICENSE) © Futurize IA contributors.
