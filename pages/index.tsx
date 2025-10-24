import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { v4 as uuidv4 } from 'uuid';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [preference, setPreference] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize userId from localStorage
  useEffect(() => {
    const storedUserId = localStorage.getItem('smartfaq_userId');
    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      const newUserId = uuidv4();
      localStorage.setItem('smartfaq_userId', newUserId);
      setUserId(newUserId);
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          message: input,
          recentMessages: messages.slice(-5) // Send last 5 messages for context
        })
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMessage: Message = { role: 'assistant', content: data.answer };
      setMessages(prev => [...prev, assistantMessage]);

      // Update preference display if detected
      if (data.preferenceDetected) {
        setPreference(data.preferenceDetected);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Failed to get response'}`
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearPreference = async () => {
    try {
      await fetch('/api/clear-preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      setPreference(null);
      alert('Preference cleared successfully!');
    } catch (error) {
      console.error('Error clearing preference:', error);
      alert('Failed to clear preference');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <Head>
        <title>Smart FAQ Assistant</title>
        <meta name="description" content="AI-powered FAQ assistant with RAG and memory" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>🤖 Smart FAQ Assistant</h1>
          <p style={styles.subtitle}>Bootcamp AI Support Bot (MVP)</p>
          {preference && (
            <div style={styles.preferenceBar}>
              <span>Current preference: <strong>{preference}</strong></span>
              <button onClick={handleClearPreference} style={styles.clearButton}>
                Clear
              </button>
            </div>
          )}
        </header>

        <main style={styles.main}>
          <div style={styles.chatContainer}>
            <div style={styles.messagesArea}>
              {messages.length === 0 && (
                <div style={styles.welcomeMessage}>
                  <p>👋 Welcome! Ask me anything about the Bootcamp AI.</p>
                  <p style={styles.hint}>Try asking:</p>
                  <ul style={styles.exampleList}>
                    <li>"What is the refund policy?"</li>
                    <li>"What are the hardware requirements?"</li>
                    <li>"When are the live sessions?"</li>
                    <li>"I want concise answers" (to set preference)</li>
                  </ul>
                </div>
              )}

              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    ...styles.message,
                    ...(msg.role === 'user' ? styles.userMessage : styles.assistantMessage)
                  }}
                >
                  <div style={styles.messageRole}>
                    {msg.role === 'user' ? '👤 You' : '🤖 Assistant'}
                  </div>
                  <div style={styles.messageContent}>{msg.content}</div>
                </div>
              ))}

              {loading && (
                <div style={{ ...styles.message, ...styles.assistantMessage }}>
                  <div style={styles.messageRole}>🤖 Assistant</div>
                  <div style={styles.messageContent}>
                    <span style={styles.loadingDots}>Thinking...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div style={styles.inputArea}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question..."
                style={styles.input}
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                style={{
                  ...styles.sendButton,
                  ...(loading || !input.trim() ? styles.sendButtonDisabled : {})
                }}
              >
                Send
              </button>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    display: 'flex',
    flexDirection: 'column'
  },
  header: {
    backgroundColor: '#2563eb',
    color: 'white',
    padding: '1.5rem',
    textAlign: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  title: {
    margin: 0,
    fontSize: '2rem',
    fontWeight: 'bold'
  },
  subtitle: {
    margin: '0.5rem 0 0 0',
    fontSize: '1rem',
    opacity: 0.9
  },
  preferenceBar: {
    marginTop: '1rem',
    padding: '0.75rem',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: '8px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem'
  },
  clearButton: {
    padding: '0.5rem 1rem',
    backgroundColor: 'white',
    color: '#2563eb',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  main: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    padding: '2rem 1rem'
  },
  chatContainer: {
    width: '100%',
    maxWidth: '800px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    height: '600px'
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  welcomeMessage: {
    textAlign: 'center',
    color: '#666',
    padding: '2rem'
  },
  hint: {
    marginTop: '1rem',
    fontWeight: 'bold',
    color: '#2563eb'
  },
  exampleList: {
    textAlign: 'left',
    display: 'inline-block',
    marginTop: '0.5rem'
  },
  message: {
    padding: '1rem',
    borderRadius: '8px',
    maxWidth: '85%'
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#2563eb',
    color: 'white'
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#f0f0f0',
    color: '#333'
  },
  messageRole: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
    opacity: 0.8
  },
  messageContent: {
    fontSize: '1rem',
    lineHeight: '1.5',
    whiteSpace: 'pre-wrap'
  },
  loadingDots: {
    animation: 'pulse 1.5s ease-in-out infinite'
  },
  inputArea: {
    padding: '1.5rem',
    borderTop: '1px solid #e0e0e0',
    display: 'flex',
    gap: '1rem'
  },
  input: {
    flex: 1,
    padding: '0.75rem',
    fontSize: '1rem',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    outline: 'none'
  },
  sendButton: {
    padding: '0.75rem 2rem',
    fontSize: '1rem',
    fontWeight: 'bold',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  sendButtonDisabled: {
    backgroundColor: '#cbd5e1',
    cursor: 'not-allowed'
  }
};
