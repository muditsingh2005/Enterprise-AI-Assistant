import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  GEMINI_API_KEY: z.string({ error: 'GEMINI_API_KEY is required' })
    .trim()
    .min(1, 'GEMINI_API_KEY is required'),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-3.8-flash'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001)
});

export function getConfig(env = process.env) {
  return envSchema.parse(env);
}
