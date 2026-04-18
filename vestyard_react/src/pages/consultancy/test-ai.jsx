import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '../components/ThemeContext';
import ThemeSwitch from '../components/ThemeSwitch';
import './test-ai.css';

/* MessagesList component */
function toSafeString(x) {
  if (x == null) return '';
  if (typeof x === 'string') return x;
  if (typeof x === 'object') {
    if (typeof x.text === 'string') return x.text;
    if (typeof x.content === 'string') return x.content;
  }
  try {
    return JSON.stringify(x);
  } catch {
    return String(x);
  }
}

function simpleTextToHtml(raw) {
  if (!raw) return '';
  const escaped = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const bolded = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  return bolded.replace(/\r\n/g, '\n').replace(/\n/g, '<br/>');
}

function MessagesList({ messages, loading }) {
  return (
    <section className="messages-wrapper">
      {messages.map((m) => {
        const msgId = m?.id ?? Math.random().toString(36).slice(2, 9);
        const isUser = m?.sender === 'user';
        if (m && typeof m === 'object' && typeof m.html === 'string' && m.html.length > 0) {
          return (
            <div key={msgId} className={`message ${isUser ? 'user' : 'ai'}`}>
              <div className="bubble" dangerouslySetInnerHTML={{ __html: m.html }} />
              <span className="time">{m?.time ?? ''}</span>
            </div>
          );
        }
        const raw = toSafeString(m?.text ?? m);
        const htmlFromText = simpleTextToHtml(raw);
        return (
          <div key={msgId} className={`message ${isUser ? 'user' : 'ai'}`}>
            <div className="bubble" dangerouslySetInnerHTML={{ __html: htmlFromText }} />
            <span className="time">{m?.time ?? ''}</span>
          </div>
        );
      })}
      {loading && (
        <div className="message ai">
          <div className="bubble typing">
            <span></span><span></span><span></span>
          </div>
        </div>
      )}
      <div id="messages-end" />
    </section>
  );
}

/* Main ConsultationUI page */
const ConsultationUI = () => {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [input, setInput] = useState('');
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentDashboard, setCurrentDashboard] = useState('op');

  /* Add consultation-page class to body */
  useEffect(() => {
    document.body.classList.add('consultation-page');
    return () => {
      document.body.classList.remove('consultation-page');
    };
  }, []);

  /* Load persisted chat */
  useEffect(() => {
    const saved = sessionStorage.getItem('vestyard-chat');
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch {
        sessionStorage.removeItem('vestyard-chat');
      }
    } else {
      const welcome = {
        id: Date.now(),
        text: "Hello! I'm **VestYardAI**, your AI consultant. Ask me anything about listings, investments, or schedule a call.",
        sender: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([welcome]);
      sessionStorage.setItem('vestyard-chat', JSON.stringify([welcome]));
    }
    setTimeout(() => inputRef.current?.focus(), 300);
  }, []);

  /* Auto-scroll to newest message */
  useEffect(() => {
    const end = document.getElementById('messages-end') || messagesEndRef.current;
    end?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  /* Submit user query */
  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = {
      id: Date.now(),
      text: input.trim(),
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    sessionStorage.setItem('vestyard-chat', JSON.stringify(newMsgs));
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/gemini/chat', {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMsg.text })
      });
      const data = await res.json();
      let aiText = '';
      let aiHtml = '';
      if (data.success) {
        const resp = data.response;
        if (resp && typeof resp === 'object') {
          if (typeof resp.text === 'function') {
            try {
              aiText = await resp.text();
            } catch {
              aiText = '';
            }
          } else if (typeof resp.text === 'string') {
            aiText = resp.text;
          } else if (typeof resp === 'string') {
            aiText = resp;
          } else {
            aiText = JSON.stringify(resp);
          }
          if (typeof resp.html === 'string') aiHtml = resp.html;
        } else if (typeof resp === 'string') {
          aiText = resp;
        } else {
          aiText = String(resp ?? '');
        }
      } else {
        aiText = `Error: ${data.error || 'Unknown error from AI'}`;
      }
      const aiReply = {
        id: Date.now() + 1,
        text: aiText,
        html: aiHtml,
        sender: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      const final = [...newMsgs, aiReply];
      setMessages(final);
      sessionStorage.setItem('vestyard-chat', JSON.stringify(final));
    } catch (err) {
      console.error('AI fetch error:', err);
      const errMsg = {
        id: Date.now() + 1,
        text: 'Failed to connect to AI service.',
        sender: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => {
        const out = [...prev, errMsg];
        sessionStorage.setItem('vestyard-chat', JSON.stringify(out));
        return out;
      });
    } finally {
      setLoading(false);
    }
  };

  /* Dock grid-toggle */
  const handleGridClick = () => {
    if (currentDashboard === 'op') {
      setCurrentDashboard('in');
      navigate('/dashboard-in');
    } else {
      setCurrentDashboard('op');
      navigate('/dashboard-op');
    }
  };

  return (
    <ThemeProvider>
      <div className="chat-ai-container">
        <header className="home-header">
          <div className="logo">Vestyard</div>
          <nav>
            <a href="#about">About</a>
            <a href="#contact">Contact Us</a>
          </nav>
          <div className="theme-switch-container">
            <ThemeSwitch />
          </div>
        </header>
        <div className="chat-title-section">
          <div className="sparkle-icon">
            <Sparkles size={40} fill="currentColor" />
          </div>
          <h1 className="chat-heading">
            <span className="heading-line">Chat with VestYardAI</span>
          </h1>
        </div>
        <MessagesList messages={messages} loading={loading} />
        <form onSubmit={handleSubmit} className="chat-input-form">
          <div
            className={`input-wrapper ${isHovered ? 'hovered' : ''} ${isFocused ? 'focused' : ''}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Ask VestYardAI anything..."
              className="query-input"
              disabled={loading}
              autoComplete="off"
            />
            <button
              type="submit"
              className="send-button"
              disabled={loading || !input.trim()}
            >
              <Send size={20} />
            </button>
          </div>
        </form>
        <div className="dock-container">
          <div className="dock">
            {[
              { label: 'Home', path: '/home' },
              { label: 'Listing', path: '/listing' },
              { label: 'Consultation', path: '/consultation' },
              { label: 'Chat', path: '/chat' }
            ].map((item) => (
              <button
                key={item.label}
                className="dock-button"
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </button>
            ))}
            <div className="dock-divider"></div>
            <button className="dock-grid-button" onClick={handleGridClick}>
              <div className="grid-container">
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default ConsultationUI;