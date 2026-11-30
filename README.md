# Kisan Awaaz — Voice-First Mandi Price Assistant

Kisan Awaaz is a mobile-first web application designed for Indian farmers to check daily government-reported mandi prices using a simulated toll-free voice call in **Telugu** (`తెలుగు`) or **Hindi** (`हिन्दी`).

> **Important Note:** Kisan Awaaz is a **browser-based simulation** of a toll-free phone call. It does not place real telephone calls or connect to WhatsApp.

## Features

- **Language-First Welcome & Voice Call Simulation**: Choose **Telugu** (`తెలుగు`) or **Hindi** (`हिन्दी`) on the welcome screen to enter the localized calling interface, hear a native greeting (when supported by browser voices, with clear written fallback otherwise), speak a crop name using `SpeechRecognition`, and hear a multi-market spoken price comparison.
- **Text & Quick-Tap Fallback**: If microphone access or browser speech recognition is unavailable, farmers can type a crop name (in Telugu, Hindi, or English) or tap a supported crop button directly.
- **Supported Crop Mapping**:
  - Tomato → `Tomato`
  - Paddy / Common Paddy → `Paddy(Common)`
  - Rice → `Paddy(Common)` (with a clear notice that prices are for common paddy, not every rice variety)
  - Chilli / Green Chilli → `Green Chilli`
  - Cotton → `Cotton`
  - Maize / Corn → `Maize`
- **Mandi Comparison Cards**: Displays market name, district, modal price per quintal (100 kg), min–max prices, variety, grade, and reporting date, sorted highest modal price first—along with a clear reminder that travel distance and transport costs also matter.
- **Honest Empty-Data & Error Handling**: Never fabricates sample prices when a market has no report for the day or when the upstream service fails.

## Tech Stack

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Browser Web Speech API (`SpeechRecognition` for voice input + `SpeechSynthesis` for Hindi audio)
- **Backend**: Node.js + Express (`server.ts`) proxying `GET /api/mandi-prices` and serving `POST /api/tts` (Telugu speech synthesis via `gemini-3.8-flash-lite-tts` when `GEMINI_API_KEY` is configured)
- **External Data Wrapper**: `https://api.dharun.dev/v1/mandi` (a third-party wrapper around government-reported Agmarknet data, not an official government-operated API)

## Optional Gemini API Key (For Telugu Voice Audio)

- **`GEMINI_API_KEY` is optional for starting and exploring Kisan Awaaz.**
- Without `GEMINI_API_KEY`, the server and Docker container still start normally: all mandi price lookups, crop comparisons, written Telugu responses, voice input, and Hindi browser voice work without any API key or Google Cloud Billing. A friendly notice explains that Telugu audio requires `GEMINI_API_KEY`.
- **For judges or developers testing Telugu audio:** You can use your own free-tier Gemini API key from [Google AI Studio](https://aistudio.google.com/) (model: `gemini-3.8-flash-lite-tts`, no Google Cloud Billing required on the Gemini Developer API free tier). Never commit `.env` or share your key in source files.

```bash
cp .env.example .env
# Then add your key to .env (which is gitignored):
# GEMINI_API_KEY=your_google_ai_studio_api_key
```

## Running with Docker (Recommended)

No API keys, Cloud Billing, or database setup are required to start the app:

```bash
docker compose up --build
```

To enable Telugu voice audio in Docker, either put `GEMINI_API_KEY=...` in a local `.env` file or pass it in your shell:

```bash
GEMINI_API_KEY=your_google_ai_studio_api_key docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000) in a modern browser (Google Chrome or Microsoft Edge recommended for microphone `SpeechRecognition` and Hindi `SpeechSynthesis`).

## Running Locally Without Docker

Requires **Node.js 22+**:

```bash
npm install
npm run dev
```

*(Optional)* Add `GEMINI_API_KEY=...` to `.env` before running `npm run dev` to enable Telugu audio playback.

Open [http://localhost:3000](http://localhost:3000).

To run a production build locally:

```bash
npm run build
NODE_ENV=production npm start
```

## Testing the Application

1. **Test the Mandi Prices Endpoint**:

   ```bash
   curl "http://localhost:3000/api/mandi-prices?commodity=Tomato&state=Telangana"
   ```

   Expected response: JSON containing `data` (array of market price records) and `meta` (retrieval timestamp and Agmarknet attribution).

   Test validation error handling:

   ```bash
   curl -i "http://localhost:3000/api/mandi-prices"
   ```

   Expected response: HTTP `400` with `{ "error": "A valid commodity name is required." }`.

2. **Test the Telugu TTS Endpoint**:

   Check configuration status:

   ```bash
   curl "http://localhost:3000/api/tts/status"
   ```

   Test speech synthesis (when `GEMINI_API_KEY` is configured):

   ```bash
   curl -X POST "http://localhost:3000/api/tts" \
     -H "Content-Type: application/json" \
     -d '{"text":"నమస్కారం! ఈ రోజు టమాటా ధర క్వింటాల్‌కు 2,400 రూపాయలు.","language":"te"}'
   ```

   - With `GEMINI_API_KEY` set: returns HTTP `200` JSON with `{ "audioBase64": "...", "mimeType": "audio/wav", "model": "gemini-3.8-flash-lite-tts" }`.
   - Without `GEMINI_API_KEY` set: returns HTTP `503` JSON with `{ "code": "MISSING_API_KEY", ... }` while the rest of the app continues working normally.

3. **Test the Frontend Voice & Fallback Flow**:
   - Open the app on the welcome screen and select **తెలుగు – Telugu** or **हिन्दी – Hindi**.
   - Confirm the calling interface opens completely in the chosen language (state defaults to **Telangana**).
   - **Telugu:** When `GEMINI_API_KEY` is configured, listen to the generated Telugu voice greeting and tap **మళ్ళీ వినండి (Repeat Audio)** to confirm cached replay; when no key is set, confirm the friendly setup banner appears and all mandi features still work.
   - **Hindi:** Confirm browser `SpeechSynthesis` plays Hindi responses and Repeat Audio works without requiring `GEMINI_API_KEY`.
   - Speak a crop name (e.g., *"టమాటా"*, *"टमाटर"*, *"Paddy"*, *"Rice"*, *"Green Chilli"*, *"Cotton"*, or *"Maize"*), or use the text box / crop buttons.

## Data Source Attribution

Mandi prices from Agmarknet, published on data.gov.in under the Government Open Data License - India.

Official dataset: [https://www.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070](https://www.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070)
