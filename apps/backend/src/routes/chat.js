import { Router } from 'express';
import { z } from 'zod';

const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(4000)
}).strict();

export const chatRequestSchema = z.object({
  messages: z.array(messageSchema)
    .min(1)
    .max(20)
    .refine((messages) => messages.at(-1)?.role === 'user', {
      message: 'The last message must be from the user.'
    })
}).strict();

export function createChatRouter(chatService) {
  if (typeof chatService !== 'function') {
    throw new TypeError('A chat service function is required.');
  }

  const router = Router();

  router.post('/', async (req, res) => {
    const result = chatRequestSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: 'Invalid request.',
        details: result.error.issues.map(({ path, message }) => ({ path, message }))
      });
    }

    const reply = await chatService(result.data.messages);
    return res.json({ reply });
  });

  return router;
}
