# repo-guardian

Production-quality GitHub automation bot built with [Probot](https://probot.github.io/).

## Features

- **Auto-label issues**: on issue open, adds:
  - `bug` if title contains `bug`
  - `documentation` if title contains `docs`
- **First-time contributor welcome**: on PR open, if it’s the author’s first PR in the repo, comments:
  - `Thanks for your first contribution! 🎉`
- **PR quality check**: on PR open/edit, if the PR body is empty, comments asking for a description

## Architecture
![Architecture](assets/diagram.png)

## Prerequisites

- Node.js 20+
- A GitHub App configured for Probot

## Setup (local)

Create a `.env` file (start from `.env.example`) and fill in values:

- `APP_ID`
- `WEBHOOK_SECRET`
- `PRIVATE_KEY`

Install deps:

```bash
npm install
```

Build TypeScript:

```bash
npm run build
```

Run locally (recommended during development):

```bash
npm run dev:ts
```

To run the compiled app (built-in HTTP server):

```bash
npm run build
npm run dev
```

To run the compiled app via the Probot CLI:

```bash
npm run build
npm run dev:probot
```

### Required environment variables

Set these before running:

- **`APP_ID`**: GitHub App ID
- **`PRIVATE_KEY`**: GitHub App private key (PEM). If your shell has trouble with multiline env vars, put it in a file and load it.
- **`WEBHOOK_SECRET`**: webhook secret you configure in the GitHub App

Optional:

- **`LOG_LEVEL`**: e.g. `debug`

### Webhooks for local development (smee)

Probot needs to receive GitHub webhooks. For local dev:

1. Create a channel:

```bash
npx smee -u https://smee.io/new
```

2. Copy the `https://smee.io/...` URL it prints.
3. In your GitHub App settings, set **Webhook URL** to that `smee.io` URL and set the same **Webhook secret** as `WEBHOOK_SECRET`.
4. Run the bot locally (with `.env` set):

```bash
npm run dev:ts
```

Then forward the smee channel to your local webhook endpoint:

```bash
npx smee-client -u <smee-url> -t http://localhost:3000/api/github/webhooks
```

## Register the GitHub App

1. Create a new GitHub App (your org or user settings).
2. Set a **Webhook URL** (for local dev, use a tunneling tool like `smee.io`).
3. Create a **Webhook secret** and set it as `WEBHOOK_SECRET`.
4. Subscribe to events:
   - **Issues**: `opened`
   - **Pull requests**: `opened`, `edited`
5. Permissions needed:
   - **Issues**: Read & write (to label issues and comment)
   - **Pull requests**: Read (to list PRs)
6. Install the app on a repository.

## Testing

Run tests:

```bash
npm test
```

Typecheck:

```bash
npm run lint:types
```

## CI

GitHub Actions workflow in `.github/workflows/ci.yml` runs typecheck + Jest on `push` and `pull_request`.

