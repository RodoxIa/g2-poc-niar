# Contributing

Thank you for improving voice interfaces for Even G2.

## Good first contributions

- Reproduce and document behavior on physical G2 hardware.
- Add tests for command routing, provider failures, or lens text shaping.
- Improve setup instructions on Linux, macOS, or Windows.
- Add or validate a provider adapter without exposing credentials in the browser bundle.
- Test `openai` or `whisper-cpp` STT mode with a physical G2 microphone capture.
- Improve accessibility and readability within the 576×288 display constraints.

## Workflow

1. Open an issue before a large change.
2. Fork the repository and create a focused branch.
3. Run both test suites:

   ```bash
   (cd backend && npm ci && npm test)
   (cd glasses-app && npm ci && npm test && npm run build)
   ```

4. Do not commit API keys, access tokens, personal prompts, audio, or `.env` files.
5. Open a pull request explaining the user-visible change and how it was verified.

Keep pull requests small and evidence-based. Hardware claims must include the Even app, firmware, SDK, and device versions used.

## Code style

- Prefer platform APIs and small dependencies.
- Keep lens copy concise and language-neutral where possible.
- Never log raw audio, prompts, or model responses by default.
- Avoid automatic actions with external side effects; require explicit confirmation.
