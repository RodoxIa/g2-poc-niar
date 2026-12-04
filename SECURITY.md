# Security policy

## Supported version

Security fixes are applied to the latest commit on `main` until the project publishes stable releases.

## Reporting a vulnerability

Do not open a public issue for secrets, authentication bypasses, prompt-data exposure, or remote abuse. Use GitHub's private vulnerability reporting for this repository. Include reproduction steps, affected versions, and impact.

Please do not test against the public demo with real personal data or high request volume.

## Deployment guidance

- Keep all model and STT credentials on the backend.
- Put the bridge behind HTTPS and a trusted reverse proxy.
- Set `TRUST_PROXY_HOPS` to the actual proxy topology.
- Set a restrictive `CORS_ORIGIN` when the deployment has a stable origin.
- Use provider-side budgets and quotas in addition to application rate limits.
- Treat voice transcripts as sensitive data and avoid retaining them by default.
