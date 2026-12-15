# PulseLog

**Product updates your users actually notice.**

PulseLog is a multi-tenant Micro-Changelog SaaS built with Next.js App Router, TypeScript, and Tailwind CSS. It combines a founder-facing changelog dashboard with a zero-dependency, Shadow DOM embeddable JavaScript widget (`widget.js`)—running completely locally out of the box with zero `.env` variables or external cloud databases required.

---

## Key Features

- **Multi-Workspace Isolation**: Manage multiple products/apps under one account, each with its own workspace name, `brand_color`, and unique `pub_...` API key.
- **Markdown Release Editor**: Create, edit, publish, unpublish, and delete changelog entries tagged as `New`, `Improvement`, or `Bug Fix` with a side-by-side live Markdown preview.
- **Interactive 5-Step Onboarding Tour**: Built-in `driver.js` spotlight tour guiding founders through workspaces, post creation, reaction tracking, appearance customization, and widget installation.
- **Isolated Shadow DOM Widget (`public/widget.js`)**: Zero-dependency vanilla JS IIFE mounted in an open Shadow DOM (`:host { all: initial }`) so host CSS never leaks in. Includes unread badge tracking via `localStorage` and optimistic emoji reactions (`🔥`, `❤️`, `👍`).
- **Live Appearance Customizer & `/demo` Sandbox**: Preview your floating drawer in real time while picking brand colors, then test the live embedded script on `/demo`.
- **Zero-Config Local Persistence & Auth**: Powered by an atomic JSON datastore (`data/pulselog.json`) with serialized write queuing, `bcryptjs` password hashing, and `jose`-signed `httpOnly` JWT session cookies.

---

## Tech Stack & Versions

| Layer | Package | Version |
| --- | --- | --- |
| Framework | `next` (App Router, Turbopack) | `16.5.1` |
| UI Library | `react` / `react-dom` | `19.3.1` |
| Language | `typescript` | `6.0.3` |
| Styling | `tailwindcss` | `4.3.5` |
| Session JWTs | `jose` | `6.3.1` |
| Password Hashing | `bcryptjs` | `3.0.3` |
| Product Tour | `driver.js` | `1.14.0` |

---

## Quick Start (3 Steps)

No `.env` file or external database setup is required.

1. **Clone the repository**
   ```bash
   git clone https://github.com/ryuken1209/pulselog.git
   cd pulselog
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your browser. On the first request, PulseLog automatically creates and seeds `data/pulselog.json`.

---

## Demo Account & Live Widget Testing

Click **Fill Demo Account** on [http://localhost:3000/login](http://localhost:3000/login) or sign in with the seeded credentials:

- **Email:** `demo@pulselog.dev`
- **Password:** `password123`

To test the embeddable widget inside a mock SaaS host app:
- Visit [http://localhost:3000/demo](http://localhost:3000/demo) (automatically loads your active workspace's `public_key` or the seeded `Acme Cloud` demo key `pub_AcmeDemo2026Key1`).
- Toggle between `bottom-right` and `bottom-left` launcher positions, open the slide-over drawer to clear the unread dot, and click emoji reactions (`🔥`, `❤️`, `👍`) to see counts update and persist across reloads.

---

## Widget Embed Usage

Copy your workspace snippet from **Dashboard → Install Snippet** and paste it before the closing `</body>` tag of any web application:

```html
<script
  src="https://your-pulselog-domain.com/widget.js"
  data-key="pub_your_workspace_key"
  data-position="bottom-right"
  async
></script>
```

### Script Attributes

| Attribute | Required | Values / Description |
| --- | --- | --- |
| `data-key` | Yes | Your workspace's unique `pub_...` public key. |
| `data-position` | No | `"bottom-right"` (default) or `"bottom-left"`. |

---

## Project Structure

```text
├── public/
│   └── widget.js                 # Zero-dependency Shadow DOM embeddable widget
└── src/
    ├── middleware.ts             # Edge/request auth guard via jose session JWTs
    ├── app/
    │   ├── page.tsx              # Landing page
    │   ├── login/ & signup/      # Email/password auth routes
    │   ├── demo/page.tsx         # Live host app sandbox embedding widget.js
    │   ├── dashboard/            # Protected founder dashboard (Posts, Appearance, Install)
    │   └── api/v1/
    │       ├── changelog/        # CORS GET endpoint for published workspace posts
    │       └── react/            # CORS POST endpoint for toggling emoji reactions
    ├── components/
    │   ├── auth/                 # Auth shell & login/signup form with Fill Demo button
    │   ├── dashboard/            # Sidebar shell, workspace switcher, Markdown drawer, driver.js tour
    │   └── demo/                 # Dynamic widget script mount helper
    └── lib/
        ├── auth/                 # jose JWT sign/verify & httpOnly cookie session helpers
        ├── db/local-db.ts        # Atomic JSON file database with write queue & demo seeding
        ├── cors.ts               # Shared CORS response & OPTIONS preflight helpers
        └── reactions.ts          # Reaction aggregation & emoji validation
```

---

## License

Licensed under the [MIT License](LICENSE).
