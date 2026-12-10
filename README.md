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

## Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key used by the backend |
| `PORT` | No | `3000` | Port the HTTP server listens on |
| `GEMINI_MODEL` | No | `gemini-4-hydrogen` | Gemini model ID for generation and coaching |

## API Endpoints

- `GET /api/health` — Returns `{ ok, model, configured }` for container health checks
- `POST /api/generate` — Generates 3 reply or opener options from text and/or an uploaded screenshot
- `POST /api/coach` — Handles multi-turn coaching questions

## License

MIT — see [LICENSE](./LICENSE).
