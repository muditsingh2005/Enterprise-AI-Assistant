export class LLMServiceError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = 'LLMServiceError';
  }
}

export function createLLMService(client, model) {
  return async function generateReply(messages) {
    const contents = messages.map(({ role, content }) => ({
      role: role === 'assistant' ? 'model' : 'user',
      parts: [{ text: content }]
    }));

    let response;
    try {
      response = await client.models.generateContent({ model, contents });
    } catch (error) {
      throw new LLMServiceError('The AI service could not complete your request.', { cause: error });
    }

    if (!response.text?.trim()) {
      throw new LLMServiceError('The AI service returned an empty response.');
    }

    return response.text.trim();
  };
}
