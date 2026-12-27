import express from 'express';
import { errorHandler } from './middleware/errorHandler.js';
import { createChatRouter } from './routes/chat.js';

export function createApp({ chatService }) {
  const app = express();

  app.use(express.json({ limit: '64kb' }));
  app.use('/api/chat', createChatRouter(chatService));
  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
  app.use(errorHandler);

  return app;
}
