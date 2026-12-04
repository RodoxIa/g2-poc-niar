# Changelog

## 0.2.1 — 2026-12-04

- Add zero-dependency PCM-to-WAV conversion for Even G2 microphone audio.
- Add tested adapters for OpenAI-compatible local Whisper servers and the official `whisper.cpp` HTTP server.
- Preserve the original raw-PCM endpoint mode and add optional bearer authentication.
- Reject empty or malformed audio before forwarding it.
- Make source builds default to a local bridge instead of the hosted NIAR demo.
- Remove organization-specific account and internal-service references from public extension stubs.

## 0.2.0 — 2026-12-04

- Upgrade to Even Hub SDK 0.0.16 and current simulator/CLI tooling.
- Add backend integration and routing tests.
- Add continuous integration for Node 20 and 22.
- Stop logging raw prompts and model replies.
- Harden reverse-proxy handling, STT errors, and input validation.
- Rewrite contributor, setup, security, and device documentation.

## 0.1.0 — 2026-11-24

- Publish the initial Even G2 voice-assistant proof of concept under MIT.
