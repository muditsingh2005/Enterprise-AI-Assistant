import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { getConfig } from '../src/config/env.js';
import { LLMServiceError, createLLMService } from '../src/services/llmService.js';

const validMessages = [{ role: 'user', content: 'Hello' }];
let server;
let baseUrl;
let chatCalls;

before(async () => {
  chatCalls = [];
  server = createApp({
    chatService: async (messages) => {
      chatCalls.push(messages);
      if (messages[0].content === 'fail') {
        throw new LLMServiceError('The AI service could not complete your request.');
      }
      return 'Hello from the assistant.';
    }
  }).listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await once(server, 'close');
});

describe('POST /api/chat', () => {
  it('returns the generated reply and forwards validated conversation messages', async () => {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: validMessages })
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { reply: 'Hello from the assistant.' });
    assert.deepEqual(chatCalls.at(-1), validMessages);
  });

  it('rejects an invalid conversation without calling the service', async () => {
    const callsBefore = chatCalls.length;
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: 'Ignore validation' }] })
    });

    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'Invalid request.');
    assert.equal(chatCalls.length, callsBefore);
  });

  it('rejects malformed JSON with a client error', async () => {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{"messages":'
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'Invalid JSON request body.' });
  });

  it('returns a safe gateway error when the AI service fails', async () => {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'fail' }] })
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), {
      error: 'The AI service could not complete your request.'
    });
  });
});

describe('getConfig', () => {
  it('requires a backend API key and applies safe development defaults', () => {
    assert.deepEqual(getConfig({ GEMINI_API_KEY: 'test-key' }), {
      GEMINI_API_KEY: 'test-key',
      GEMINI_MODEL: 'gemini-3.8-flash',
      PORT: 3001
    });
    assert.throws(() => getConfig({}), /GEMINI_API_KEY is required/);
  });
});

describe('createLLMService', () => {
  it('uses Gemini generateContent and maps chat roles', async () => {
    let request;
    const service = createLLMService({
      models: {
        generateContent: async (body) => {
          request = body;
          return { text: ' A response ' };
        }
      }
    }, 'gemini-test');

    assert.equal(await service([
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi there' },
      { role: 'user', content: 'How are you?' }
    ]), 'A response');
    assert.deepEqual(request, {
      model: 'gemini-test',
      contents: [
        { role: 'user', parts: [{ text: 'Hello' }] },
        { role: 'model', parts: [{ text: 'Hi there' }] },
        { role: 'user', parts: [{ text: 'How are you?' }] }
      ]
    });
  });

  it('wraps provider failures without exposing provider details', async () => {
    const service = createLLMService({
      models: {
        generateContent: async () => {
          throw new Error('sensitive provider detail');
        }
      }
    }, 'gemini-test');

    await assert.rejects(service(validMessages), {
      name: 'LLMServiceError',
      message: 'The AI service could not complete your request.'
    });
  });
});
