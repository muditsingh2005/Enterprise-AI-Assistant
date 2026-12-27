import { useRef, useState } from 'react';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending) return;

    const userMessage = { role: 'user', content };
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    setDraft('');
    setError('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: conversation.slice(-20) })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'The request could not be completed.');
      }
      if (typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('The server returned an invalid response.');
      }

      setMessages((current) => [...current, { role: 'assistant', content: data.reply }]);
      requestAnimationFrame(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }));
    } catch (requestError) {
      setError(requestError.message || 'Unable to reach the assistant. Please try again.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-mark" aria-hidden="true">AI</div>
        <div>
          <p className="eyebrow">ENTERPRISE AI</p>
          <h1>Assistant</h1>
        </div>
        <span className="status"><span /> Ready</span>
      </header>

      <section className="chat-panel" aria-label="Chat conversation">
        <div className="conversation" aria-live="polite">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon" aria-hidden="true">✦</div>
              <h2>How can I help you today?</h2>
              <p>Ask a question to start a conversation with your AI assistant.</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <article className={`message ${message.role}`} key={`${index}-${message.role}`}>
                <div className="message-label">{message.role === 'user' ? 'You' : 'Assistant'}</div>
                <p>{message.content}</p>
              </article>
            ))
          )}
          {isSending && (
            <div className="message assistant" role="status">
              <div className="message-label">Assistant</div>
              <p className="typing">Thinking<span>.</span><span>.</span><span>.</span></p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}

        <form className="composer" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor="message">Message the assistant</label>
          <textarea
            id="message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form.requestSubmit();
              }
            }}
            placeholder="Message the assistant..."
            maxLength={4000}
            rows={1}
            disabled={isSending}
          />
          <button type="submit" disabled={isSending || !draft.trim()} aria-label="Send message">
            {isSending ? '…' : '↑'}
          </button>
        </form>
        <p className="hint">Enter to send · Shift + Enter for a new line</p>
      </section>
      <footer>AI responses can be inaccurate. Verify important information.</footer>
    </main>
  );
}
