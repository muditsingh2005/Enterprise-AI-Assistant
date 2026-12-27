import { LLMServiceError } from '../services/llmService.js';

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof LLMServiceError) {
    console.error('LLM request failed:', error.cause ?? error);
    return res.status(502).json({ error: error.message });
  }

  if (error.status === 413) {
    return res.status(413).json({ error: 'Request body is too large.' });
  }

  if (error.status === 400 || error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  console.error('Unhandled API error:', error);
  return res.status(500).json({ error: 'An unexpected server error occurred.' });
}
