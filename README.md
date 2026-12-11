# Plug AI (Self-Hosted)

A clean, self-hosted AI texting and reply assistant you can run in a single Docker container. Upload or paste a chat screenshot, pick a tone, and get natural, ready-to-send replies, profile openers, and quick conversation advice.

## Features

- **Screenshot & Chat Replies**: Drop, upload, or paste (`Ctrl+V`) a chat screenshot or conversation text to get 3 tailored reply options.
- **Profile Openers**: Paste a dating bio/prompt or upload a profile screenshot to generate personalized opening lines.
- **Conversation Coach**: Built-in advice chat for timing, follow-ups, and next steps.
- **Tone & Refinements**: Switch between `Playful`, `Witty`, `Confident`, and `Warm`, or refine outputs with one click (`Shorter`, `Bolder`, `More Casual`).
- **Private Local History**: Saved drafts and copyable history stay in your browser (`localStorage`)—no external database required.
- **Server-Side API Key**: Your `GEMINI_API_KEY` stays strictly on the Express backend and is never exposed to the browser.

## Quick Start (Docker Compose)

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/plug-ai.git
   cd plug-ai
   ```

2. **Configure your API key**

   ```bash
   cp .env.example .env
   ```

   Open `.env` and set `GEMINI_API_KEY` to your key from [Google AI Studio](https://aistudio.google.com/apikey).

3. **Build and start**

   ```bash
   docker compose up -d --build
   ```

   Open `http://localhost:3000` in your browser.

## Run with Docker CLI

```bash
docker build -t plug-ai .
docker run -d \
  --name plug-ai \
  -p 3000:3000 \
  -e GEMINI_API_KEY="your-api-key-here" \
  --restart unless-stopped \
  plug-ai
```

## Deploy on Vercel

Plug AI includes a preconfigured `vercel.json` and serverless endpoints under `api/` sharing the same Express logic as Docker—and Vercel gives you **HTTPS automatically**, so Android PWA install and **Share → Plug AI** work right away.

1. Push this repository to GitHub and import it in [Vercel](https://vercel.com/new).
2. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables** (plus optional `GEMINI_MODEL`, `ANDROID_PACKAGE_NAME`, and `ANDROID_SHA256_FINGERPRINTS`).
3. Click **Deploy**. `vercel.json` handles `--legacy-peer-deps`, 60-second AI function timeouts, PWA service-worker cache headers, `/.well-known/assetlinks.json`, and `/share-target` automatically.

Uploaded and shared screenshots are automatically resized and compressed in the browser to stay under Vercel's 4.5 MB serverless request limit.

## Local Development

Requires Node.js 22+.

```bash
npm install --legacy-peer-deps
cp .env.example .env
# Add your GEMINI_API_KEY to .env
npm run dev
```

Useful scripts:

- `npm run dev` — Start Express + Vite dev server on `http://localhost:3000`
- `npm run build` — Build the production frontend into `dist/`
- `npm start` — Run the production server (`node server.ts`)
- `npm test` — Run unit tests (`tsx --test`)
- `npm run lint` — TypeScript typecheck (`tsc --noEmit`)

## Install on Android

Plug AI ships as an installable Android Progressive Web App (PWA) with a standalone full-screen layout, adaptive maskable icon, home-screen shortcuts (`Reply`, `Opener`, `Coach`), and native **Share → Plug AI** screenshot support.

### Option 1: Install from Chrome (Recommended)

1. Serve your Docker container over **HTTPS** (Chrome requires HTTPS outside `localhost` for full install and Share Target support — e.g. [Tailscale Serve](https://tailscale.com/kb/1312/serve), [Caddy](https://caddyserver.com/), or [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)).
2. Open your Plug AI URL in Chrome on Android.
3. Tap the **Install** banner (or **⋮ → Install app** / **Install App** in the footer).
4. In any chat or gallery app, tap **Share → Plug AI** to load a screenshot directly into the Reply workspace.

### Option 2: Build an Android APK / Play Store Bundle (TWA)

To package your hosted HTTPS deployment as a standalone Android `.apk` or `.aab` using [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) (requires JDK 17+ and Android SDK on your machine):

```bash
npm i -g @bubblewrap/cli
mkdir plug-ai-android && cd plug-ai-android
bubblewrap init --manifest="https://your-plug-ai-domain/manifest.webmanifest"
bubblewrap build
```

To hide the browser address bar inside the APK, set `ANDROID_PACKAGE_NAME` and your signing key's `ANDROID_SHA256_FINGERPRINTS` in `.env` and restart the container—Plug AI automatically serves `/.well-known/assetlinks.json`.

## Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key used by the backend |
| `PORT` | No | `3000` | Port the HTTP server listens on |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID for generation and coaching (use `gemini-4-hydrogen` for deeper reasoning) |
| `ANDROID_PACKAGE_NAME` | No | — | Android package ID for `/.well-known/assetlinks.json` (TWA/APK) |
| `ANDROID_SHA256_FINGERPRINTS` | No | — | Comma-separated SHA-256 cert fingerprints for Android TWA verification |

## API Endpoints

- `GET /api/health` — Returns `{ ok, model, configured }` for container health checks
- `POST /api/generate` — Generates 3 reply or opener options from text and/or an uploaded screenshot
- `POST /api/coach` — Handles multi-turn coaching questions
- `GET /.well-known/assetlinks.json` — Serves Android Digital Asset Links when configured

## License

MIT — see [LICENSE](./LICENSE).
