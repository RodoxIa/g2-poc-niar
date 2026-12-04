# Even Hub Submission Kit - NIAR Assistant

Updated: 2026-12-04

## Files

- App package: `glasses-app/niar-assistant.ehpk`
- Demo video: `https://eveng2.futurizeia.com/g2-demo.mp4`
- Public demo page: `https://eveng2.futurizeia.com/`
- Thumbnail: `https://eveng2.futurizeia.com/thumb.jpg`

## App Metadata

App name: NIAR Assistant

Package ID: `ai.futurize.niar.g2`

Version: `1.1.0`

Category: Productivity / AI Assistant

Supported language: English

Short description:
Hands-free AI assistant for Even G2. Speak a question or business command, and NIAR returns a concise answer on the lens.

Full description:
NIAR Assistant turns Even G2 into a lightweight front end for a real multi-agent AI operation. The user speaks through the glasses microphone, NIAR processes the request through Futurize IA's assistant backend, and a short, readable answer is rendered directly on the lens.

The current prototype focuses on hands-free question answering and business command previews. It is designed for fast glanceable output, not long chat sessions. Future versions can add CRM lookups, lead alerts, scheduling, translation, and operational commands.

## Value For Even G2

- Shows a practical AI-agent use case on the lens.
- Uses the glasses for short, contextual answers where a phone screen is unnecessary.
- Demonstrates voice-in and lens-out interaction for business productivity.
- Keeps the interface minimal and glanceable for daily use.

## Permissions Explanation

Microphone:
Used only when the user asks a question or gives a voice command through the glasses.

Network:
Used to send the user's question to the NIAR assistant backend and return a concise response to the lens.

## Privacy Summary

NIAR Assistant processes voice prompts to generate answers. Audio or transcripts are sent to Futurize IA's backend only for the purpose of responding to the user's request. The app does not sell user data and does not use prompts for advertising targeting.

Recommended privacy URL:
`https://eveng2.futurizeia.com/privacy`

## Review Notes

The package is built with Even Hub SDK 0.0.16, passes TypeScript validation, and has been validated in the official simulator. Real-device validation still depends on access to Even G2 hardware or a community tester.

The public demo page includes a short vertical video showing the lens flow and a live web demo of the assistant response pattern.

## Current CLI submission flow

The current Even Hub CLI supports authenticated creation and upload:

```bash
cd glasses-app
npm ci
npm run build
npx evenhub pack app.json dist -o niar-assistant.ehpk --sdk-ver 0.0.16
npx evenhub login
npx evenhub create niar-assistant.ehpk --name "NIAR Assistant" --tagline "Voice questions, concise answers on your G2 lens"
```

For later builds, use `npx evenhub upload niar-assistant.ehpk -m "<changelog>"`. Login and final submission must be completed by the Even Hub account owner.
