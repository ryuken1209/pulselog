# Contributing to PulseLog

Thank you for your interest in contributing to PulseLog!

## Local Development

```bash
npm install
npm run dev
```

No environment variables or external database setup are needed—`data/pulselog.json` is automatically initialized on the first request.

## Verification Checklist

Before opening a pull request, please ensure all static checks and the production build pass cleanly with zero errors or warnings:

```bash
npm run typecheck
npm run lint
npm run build
```

## Guidelines

- Keep UI components modular, strongly typed with TypeScript, and scoped cleanly.
- Never commit `data/`, `.env*` secrets, `node_modules/`, or `.next/`.
- Validate user authentication and workspace ownership on the server for all mutations.
