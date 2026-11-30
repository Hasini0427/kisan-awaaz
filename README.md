# Kisan Awaaz — Voice-First Mandi Price Assistant

Kisan Awaaz is a mobile-first, voice-based web application designed to help Indian farmers check daily mandi (agricultural market) prices through a simple simulated toll-free call experience.

Farmers can select Telugu (తెలుగు) or Hindi (हिन्दी), speak or type a crop name, and receive mandi price information from different markets. The application compares available market prices and provides voice responses to help farmers make more informed selling decisions.

> **Important Note:** Kisan Awaaz is a browser-based simulation of a toll-free phone call. It does not place real telephone calls or connect to WhatsApp.

## Features

- **Language-First Welcome Screen:** Choose Telugu (తెలుగు) or Hindi (हिन्दी) before entering the calling interface.
- **Voice Call Simulation:** Start a simulated call and interact with the Kisan Awaaz assistant.
- **Voice-Based Crop Search:** Speak a crop name using the browser's Speech Recognition feature.
- **Telugu and Hindi Voice Support:** Provides spoken responses using native browser voices and Gemini-powered Telugu audio fallback.
- **Text Input Fallback:** Type a crop name in Telugu, Hindi, or English when microphone access or speech recognition is unavailable.
- **Quick Crop Selection:** Select commonly searched crops directly using buttons.
- **Supported Crop Mapping:**
  - Tomato → `Tomato`
  - Paddy / Common Paddy → `Paddy(Common)`
  - Rice → `Paddy(Common)` (with a notice that prices are for common paddy, not every rice variety)
  - Chilli / Green Chilli → `Green Chilli`
  - Cotton → `Cotton`
  - Maize / Corn → `Maize`
- **Mandi Price Comparison Cards:** Displays market name, district, modal price per quintal (100 kg), minimum and maximum prices, variety, grade, and reporting date.
- **Price Sorting:** Markets are displayed in descending order of modal price.
- **Farmer-Friendly Recommendations:** Provides market price comparisons and reminds farmers to consider travel distance and transportation costs before choosing a market.
- **Voice Replay:** Allows farmers to listen to the assistant's response again.
- **Empty-Data and Error Handling:** Does not generate fake prices when market data is unavailable or the external service fails.

## Technology Stack

### Frontend
- React 19
- Vite 6
- TypeScript
- Tailwind CSS v4
- Browser Web Speech API
  - Speech Recognition for voice input
  - Speech Synthesis for native browser voice output

### Backend
- Node.js 22
- Express
- TypeScript
- Google Gemini API for Telugu text-to-speech

### Voice Processing

**Telugu:**
- First checks whether a native Telugu browser voice is available.
- Uses the native voice when supported.
- If a native Telugu voice is unavailable, uses Gemini TTS when `GEMINI_API_KEY` is configured.
- Gemini TTS first tries `gemini-3.8-flash-lite-tts` and can fall back to `gemini-3.8-flash-tts` when required.
- Includes audio caching for repeated playback.

**Hindi:**
- Uses the browser's native Hindi Speech Synthesis voice when available.

### External Mandi Data Service

The application retrieves mandi information through:

https://api.dharun.dev/v1/mandi

This is a third-party wrapper around government-reported Agmarknet data. It is not an official government-operated API.

## Requirements

Before running Kisan Awaaz, make sure you have:

- Windows, macOS, or Linux.
- Google Chrome or Microsoft Edge (recommended).
- Docker Desktop with Docker Compose, OR Node.js 22 or later.
- An internet connection for mandi data retrieval and Gemini-powered Telugu audio.
- Microphone access for voice input.

**Note:** A Gemini API key is optional. It is not required to start the application or use its main mandi price features.

## Environment Setup (.env)

Before running the application, you can create a `.env` file in the root project folder.

The `.env` file is used to store environment variables, including the optional Gemini API key.

### Step 1: Create the .env file

First, make sure you are inside the project folder containing `package.json` and `docker-compose.yml`.

Copy the example environment file.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

### Step 2: Configure the environment variables

Open the newly created `.env` file.

It contains:

```env
PORT=3000
NODE_ENV=development
GEMINI_API_KEY=
```

To enable Gemini-powered Telugu audio, add your API key:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key
```

You can obtain a Gemini API key from:

https://aistudio.google.com/

### Important Notes

- Creating `.env` is optional for application startup.
- `GEMINI_API_KEY` is optional and is only required for Gemini-powered Telugu audio when a native Telugu browser voice is unavailable.
- Without an API key, the application can still start, retrieve mandi prices, display written responses, and use available browser voices.
- The `.env` file must remain private.
- Never upload your actual `.env` file or API key to GitHub.
- The `.env.example` file is provided as a safe template without a real API key.

## How to Run Using Docker (Recommended)

Docker is the recommended way to run Kisan Awaaz.

### Step 1: Install Docker Desktop

Download and install Docker Desktop:

https://www.docker.com/products/docker-desktop/

Start Docker Desktop and make sure it is running.

### Step 2: Clone the GitHub Repository

Open PowerShell or a terminal and run:

```bash
git clone https://github.com/Hasini0427/kisan-awaaz.git
```

Enter the project folder:

```bash
cd kisan-awaaz
```

### Step 3: Create the .env File (Optional)

If you want to enable Gemini-powered Telugu audio, follow the Environment Setup instructions above and add your API key.

If you only want to start and explore the application, you can skip this step.

### Step 4: Build and Start the Application

Run:

```bash
docker compose up --build
```

Docker automatically:
- Builds the application image.
- Installs the required dependencies.
- Builds the frontend.
- Starts the backend server.
- Exposes the application on port `3000`.

No database setup or API key is required for basic startup.

### Step 5: Open the Application

Open Google Chrome or Microsoft Edge and visit:

http://localhost:3000

The Kisan Awaaz welcome screen should appear.

### Step 6: Stop the Application

Press `Ctrl + C` in the terminal.

To stop and remove the containers, run:

```bash
docker compose down
```

## How to Run Without Docker

Kisan Awaaz can also be started directly using Node.js.

### Step 1: Install Node.js

Download Node.js 22 or later:

https://nodejs.org/

Verify the installation:

```bash
node --version
npm --version
```

### Step 2: Clone the Repository

```bash
git clone https://github.com/Hasini0427/kisan-awaaz.git
```

Enter the project folder:

```bash
cd kisan-awaaz
```

### Step 3: Install Dependencies

Run:

```bash
npm install
```

### Step 4: Create the .env File (Optional)

If you want Gemini-powered Telugu audio, create `.env` using `.env.example` and add your API key as explained in the Environment Setup section.

This step is optional.

### Step 5: Start the Application

Run:

```bash
npm run dev
```

### Step 6: Open the Application

Visit:

http://localhost:3000

## API Endpoints

The backend provides the following endpoints:

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/mandi-prices` | GET | Retrieves mandi price information |
| `/api/tts` | POST | Generates Telugu speech audio |
| `/api/tts/status` | GET | Checks Telugu TTS configuration |

### 1. Test the Mandi Prices Endpoint

Example request:

```bash
curl "http://localhost:3000/api/mandi-prices?commodity=Tomato&state=Telangana"
```

Expected response:

JSON containing:
- `data`: Array of available market price records.
- `meta`: Retrieval timestamp and source attribution.

Test validation error handling:

```bash
curl -i "http://localhost:3000/api/mandi-prices"
```

Expected result:

HTTP `400` with an error message indicating that a valid commodity name is required.

### 2. Test the Telugu TTS Endpoint

Check configuration status:

```bash
curl "http://localhost:3000/api/tts/status"
```

Test speech synthesis when a Gemini API key is configured:

```bash
curl -X POST "http://localhost:3000/api/tts" \
  -H "Content-Type: application/json" \
  -d '{"text":"నమస్కారం! ఈ రోజు టమాటా ధర క్వింటాల్‌కు 2,400 రూపాయలు.","language":"te"}'
```

Expected behavior:

- When Gemini TTS is available, the endpoint returns audio data such as `audioBase64`, `mimeType`, and the model used.
- When `GEMINI_API_KEY` is missing, it returns an appropriate configuration error.
- If Gemini quota or service availability prevents audio generation, the application can still display written responses and use an available native Telugu browser voice.

## Testing the Application

Follow these steps to test the main application features.

### 1. Language Selection

- Open the welcome screen.
- Select Telugu or Hindi.
- Confirm that the calling interface opens in the selected language.
- Check that the default state is Telangana.

### 2. Voice Interaction

- Start the simulated call.
- Allow microphone access when requested.
- Speak a crop name, such as Tomato or Paddy.
- Check whether the application recognizes the crop.

### 3. Text and Quick-Tap Fallback

If voice input is unavailable:

- Enter a crop name in the text box.
- Alternatively, select a crop using the quick-selection buttons.
- Confirm that the application retrieves the corresponding mandi information.

### 4. Mandi Price Comparison

- Search for a crop such as Tomato.
- Check the available market records.
- Confirm that markets are sorted by descending modal price.
- Verify the reporting date and price per quintal.
- Check the reminder about transportation costs and travel distance.

### 5. Telugu Voice Testing

- Select Telugu.
- If a native Telugu browser voice is available, confirm that it speaks the response.
- Otherwise, confirm that Gemini TTS generates the Telugu audio when the API key is configured.
- Test the Repeat Audio option.

### 6. Telugu Voice Compatibility

- The application first checks for a native Telugu text-to-speech voice in the browser.
- If a native Telugu voice is unavailable, it uses Gemini TTS as a fallback.
- Microsoft Edge may use the native Telugu voice available on Windows.
- Google Chrome may not have a Telugu voice installed on some Windows systems and may therefore depend on Gemini TTS.
- Gemini TTS requires a valid `GEMINI_API_KEY` and available API quota.
- Voice availability depends on the browser, operating system, installed voices, and API quota.
- Written Telugu responses and mandi price information remain available even when Telugu audio is unavailable.

### 7. Hindi Voice Testing

- Select Hindi.
- Confirm that the browser's Hindi voice plays the greeting and response.
- Test the Repeat Audio option.

### 8. Empty Data and Error Handling

- Test a crop for which market records are unavailable, if possible.
- Confirm that the application displays an appropriate message instead of showing fabricated prices.

## Data Source Attribution

Mandi price information is retrieved through a third-party wrapper around government-reported Agmarknet data.

Official government dataset:

https://www.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070

Source: Agmarknet, published on data.gov.in under the Government Open Data License - India.

The displayed modal price represents the reported market price per quintal (100 kg).

Actual farmer returns may differ because of transportation, handling, quality, and other costs.

## Limitations

- The current application is a prototype with a simulated call experience, not a real toll-free telephone service.
- Telugu and Hindi are the currently supported interface languages.
- Voice recognition and native voice availability depend on the browser and operating system.
- Gemini-powered Telugu audio depends on API configuration, model availability, and usage quotas.
- Mandi data availability depends on the third-party service and its upstream data source.
- Not every market reports prices every day.
- The application does not currently calculate actual travel distances or transportation expenses.
- An internet connection is required for live mandi data retrieval and Gemini-powered audio.

## Future Enhancements

- Add support for more Indian languages.
- Introduce real telephone-based interaction.
- Add location-based mandi recommendations.
- Include transportation cost estimates.
- Improve offline accessibility and low-network support.
- Expand crop and market coverage.

## Repository

GitHub Repository:

https://github.com/Hasini0427/kisan-awaaz

**Kisan Awaaz — Helping farmers make informed market decisions through voice-first technology.**