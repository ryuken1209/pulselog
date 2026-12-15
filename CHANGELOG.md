# Changelog

All notable changes to **PulseLog** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-15

### Added
- **Auth & Workspaces**: Email/password `/signup` and `/login` routes with `bcryptjs` password hashing, `jose`-signed `httpOnly` session cookies (`pulselog_session`), route-protection middleware, multi-workspace switcher, and first-workspace onboarding.
- **Dashboard CRUD**: Founder dashboard at `/dashboard` featuring changelog post creation, editing, publishing/unpublishing, and deletion with confirmation dialogs, `New` / `Improvement` / `Bug Fix` tags, Markdown editor with side-by-side live preview, and aggregated reaction counts.
- **Widget Appearance & Install**: Live floating drawer mockup with workspace name and `brand_color` picker (`/dashboard/appearance`), plus one-click copyable `<script>` embed snippet (`/dashboard/install`).
- **Public CORS API**: Server-backed `GET /api/v1/changelog` and `POST /api/v1/react` endpoints with `OPTIONS` preflight support and visitor reaction toggling.
- **Shadow DOM Widget & Demo**: Self-contained `public/widget.js` IIFE with Shadow DOM CSS isolation, `localStorage` visitor/unread tracking, safe Markdown rendering, and optimistic emoji reactions, testable live at `/demo`.
- **Interactive Tour**: 5-step `driver.js` spotlight onboarding walkthrough with `1/5`–`5/5` progress counter, `localStorage` persistence (`pulselog_tour_done`), and top-bar **Take Tour** replay button.
- **Zero-Config Local DB**: Atomic local JSON storage layer (`src/lib/db/local-db.ts` → `data/pulselog.json`) with serialized write queue and automatic demo account/workspace seeding.
