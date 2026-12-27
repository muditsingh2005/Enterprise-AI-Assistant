import { GoogleGenAI } from '@google/genai';
import { createApp } from './app.js';
import { getConfig } from './config/env.js';
import { createLLMService } from './services/llmService.js';

const config = getConfig();
const client = new GoogleGenAI({ apiKey: config.GEMINI_API_KEY });
const chatService = createLLMService(client, config.GEMINI_MODEL);
const app = createApp({ chatService });

app.listen(config.PORT, () => {
  console.log(`Backend listening on http://localhost:${config.PORT}`);
});
