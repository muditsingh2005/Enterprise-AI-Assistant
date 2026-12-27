# Enterprise AI Assistant

Phase 1 provides a React/Vite chat UI backed by an Express API and Google's official `@google/genai` JavaScript SDK. The backend calls Gemini using the Google AI Studio API key. The key is read only by the backend and must never be placed in a frontend environment variable.

## Requirements

- Node.js 22+ and npm
- A Gemini API key from Google AI Studio

## Setup

1. Install dependencies from the repository root:

   ```sh
   npm install
   ```

2. Create `apps/backend/.env` from `apps/backend/.env.example` and set `GEMINI_API_KEY`:

   ```dotenv
   GEMINI_API_KEY=your_api_key
   GEMINI_MODEL=gemini-3.8-flash
   PORT=3001
   ```

   Get a key from [Google AI Studio](https://aistudio.google.com/app/apikey). `GEMINI_MODEL` and `PORT` are optional. The key is required at backend startup. Do not commit `.env`.

3. Start both applications from the repository root:

   ```sh
   npm run dev
   ```

   Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the backend on port 3001.

## API

`POST /api/chat`

Request:

```json
{
  "messages": [
    { "role": "user", "content": "Hello" }
  ]
}
```

The request accepts 1-20 non-empty user/assistant messages (up to 4,000 characters each) and requires the last message to be from the user.

Success response:

```json
{ "reply": "Hello! How can I help?" }
```

Invalid requests return `400` with validation details. Gemini API failures return a generic `502` response; provider details are logged by the backend and are not sent to the browser.

## Verify

```sh
npm test
npm run build
```

The backend tests cover request validation, successful chat responses, and upstream failures. The frontend build verifies the Vite/React app compiles. To verify the live Gemini flow, configure the API key, start the apps, and send a message in the browser. API usage may require an active billing/quota allowance for the Google AI Studio project.

## Phase 1 scope

This phase intentionally does not include RAG, authentication, MCP, caching, or other future-phase functionality.
