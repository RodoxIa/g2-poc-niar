# NIAR Assistant — Even Hub app

The device-side application captures G2 microphone PCM, sends it to the configured bridge for transcription and a short assistant response, then renders that response on the lens.

## Development

```bash
cp .env.example .env.local
npm ci
VITE_SIM_TEXT_MODE=1 npm run dev
npm run simulate
```

`VITE_SIM_TEXT_MODE=1` adds a companion-WebView text box and exposes `window.__niarAsk(text)` for automation. Both paths exercise the same backend and lens rendering code.

## Real hardware

```bash
npm run dev
npx evenhub qr --url http://<your-ip>:5173
```

The app expects PCM s16le, 16 kHz, mono from `event.audioEvent.audioPcm`. It flushes an utterance after 900 ms without new frames. Double-click exits the page container.

## Build and pack

```bash
npm test
npm run build
npx evenhub pack app.json dist -o niar-assistant.ehpk --sdk-ver 0.0.16
```

The manifest requires microphone and network permissions. Change the network whitelist if you self-host the bridge on another domain.
