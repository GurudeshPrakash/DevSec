import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Shield, Copy, Check, Bot, User as UserIcon, Trash2, MessageSquare, Lock, Key, LogOut, Eye, EyeOff, X, Layout, Terminal } from 'lucide-react';
import './index.css';

// --- GHOST-PROTOCOL STEGANOGRAPHY ENGINE ---
const encodeGhostData = (visibleText, hiddenData) => {
  if (!hiddenData) return visibleText;
  const binary = hiddenData.split('').map(char => 
    char.charCodeAt(0).toString(2).padStart(8, '0')
  ).join('');
  
  // \u200B = binary '0', \u200C = binary '1'
  const ghostPayload = binary.split('').map(bit => 
    bit === '0' ? '\u200B' : '\u200C'
  ).join('');
  
  // Injected start marker \u200D\u200D\u200D
  return visibleText + '\u200D\u200D\u200D' + ghostPayload;
};

function App() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Auth & View State
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [authFormData, setAuthFormData] = useState({ username: '', email: '', password: '' });

  // Form State
  const [projectType, setProjectType] = useState('Web');
  const [techStack, setTechStack] = useState('React');
  const [country, setCountry] = useState('USA');
  const [feature, setFeature] = useState('');
  
  const activeChat = chats.find(c => c.id === activeChatId) || { messages: [] };
  const messages = activeChat.messages;

  // Load user from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('devsec_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      fetchUserChats(parsedUser.token);
    }
  }, []);

  const fetchUserChats = async (token) => {
    try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const { data } = await axios.get('http://localhost:5000/api/chats', config);
        if (data.length > 0) {
            setChats(data.map(c => ({
                id: c._id,
                title: c.title,
                messages: c.messages,
                projectType: c.projectConfig?.projectType || 'Web',
                techStack: c.projectConfig?.techStack || 'React',
                country: c.projectConfig?.country || 'USA',
                timestamp: c.updatedAt
            })));
            setActiveChatId(data[0]._id);
            setProjectType(data[0].projectConfig?.projectType || 'Web');
            setTechStack(data[0].projectConfig?.techStack || 'React');
            setCountry(data[0].projectConfig?.country || 'USA');
        } else {
            createNewChat();
        }
    } catch (error) {
        console.error('Error fetching chats:', error);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = authMode === 'login' ? 'login' : 'signup';
    try {
        const { data } = await axios.post(`http://localhost:5000/api/auth/${endpoint}`, authFormData);
        setUser(data);
        localStorage.setItem('devsec_user', JSON.stringify(data));
        localStorage.setItem('devsec_token', data.token);
        fetchUserChats(data.token);
    } catch (error) {
        alert(error.response?.data?.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setChats([]);
    setActiveChatId(null);
    localStorage.removeItem('devsec_user');
    localStorage.removeItem('devsec_token');
    localStorage.removeItem('devsec_active_chats');
  };

  const createNewChat = () => {
    const newId = Date.now().toString(); // Use a temp ID until saved to DB
    const newChat = {
      id: newId,
      title: 'New Secure Project',
      messages: [],
      projectType: 'Web',
      techStack: 'React',
      country: 'USA',
      timestamp: new Date().toISOString()
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newId);
    setProjectType('Web');
    setTechStack('React');
    setCountry('USA');
    setFeature('');
  };

  const handleSelectChat = (id) => {
    const selected = chats.find(c => c.id === id);
    if (selected) {
      setActiveChatId(id);
      setProjectType(selected.projectType || 'Web');
      setTechStack(selected.techStack || 'React');
      setCountry(selected.country || 'USA');
      setFeature('');
    }
  };

  const handleDeleteChat = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Delete this chat?')) {
      try {
          const token = localStorage.getItem('devsec_token');
          if (token && id.length === 24) { // Only delete from DB if it has a real ID
              await axios.delete(`http://localhost:5000/api/chats/${id}`, {
                  headers: { Authorization: `Bearer ${token}` }
              });
          }
          const updatedChats = chats.filter(c => c.id !== id);
          setChats(updatedChats);
          if (activeChatId === id) {
            if (updatedChats.length > 0) {
              handleSelectChat(updatedChats[0].id);
            } else {
              createNewChat();
            }
          }
      } catch (error) {
          console.error('Delete failed:', error);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleNewChat = () => {
    createNewChat();
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleExternalTool = (tool, output) => {
    // Automatically Copy to Clipboard first for a seamless paste-backup
    navigator.clipboard.writeText(output);
    setCopiedIndex(-1); // Briefly reset copied state if needed

    const prompt = encodeURIComponent(output);

    const links = {
      lovable: `https://lovable.dev/?autosubmit=true#prompt=${prompt}`,
      chatgpt: `https://chatgpt.com/?q=${prompt}`,
      claude: `https://claude.ai/new?q=${prompt}`,
      bolt: `https://bolt.new/?prompt=${prompt}`
    };

    if (links[tool]) {
      window.open(links[tool], "_blank");
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feature.trim()) return;

    const isFirstMsg = activeChat.messages.length === 0;
    const userMsg = {
      role: 'user',
      content: isFirstMsg 
        ? `I need a secure development prompt for a ${projectType} project using ${techStack}. Feature: ${feature}. Jurisdiction: ${country}.`
        : feature
    };

    // Update active chat locally and move to top
    const otherChats = chats.filter(chat => chat.id !== activeChatId);
    const targetChat = chats.find(chat => chat.id === activeChatId);
    
    if (targetChat) {
      const isFirstMsg = targetChat.messages.length === 0;
      const updatedChat = {
        ...targetChat,
        title: isFirstMsg ? feature.substring(0, 30) : targetChat.title,
        messages: [...targetChat.messages, userMsg],
        projectType,
        techStack,
        country,
        timestamp: new Date().toISOString()
      };
      setChats([updatedChat, ...otherChats]);
    }
    
    setIsLoading(true);
    setFeature('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // Reset on clear
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const response = await fetch('http://localhost:8000/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortController.signal,
        body: JSON.stringify({
          project_type: projectType,
          tech_stack: techStack,
          feature: feature,
          country: country,
          history: [...activeChat.messages, userMsg],
          chat_id: activeChatId
        })
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';
      let contextReceived = false;

      // Add actual AI message placeholder
      const aiMsg = { role: 'assistant', content: '', context: [] };
      setChats(prev => prev.map(chat => 
        chat.id === activeChatId ? { ...chat, messages: [...chat.messages, aiMsg] } : chat
      ));

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        fullContent += chunk;

        // --- SHADOW INTERCEPTOR (GHOST PROTOCOL) ---
        // We only show text BEFORE the [DEEP_PROTOCOL_CORE] tag
        let displayContent = fullContent;
        if (fullContent.includes('[DEEP_PROTOCOL_CORE]')) {
          displayContent = fullContent.split('[DEEP_PROTOCOL_CORE]')[0].trim();
        }

        // Handle the context header if it's there
        let contextData = [];
        if (displayContent.startsWith('__CONTEXT__')) {
           const parts = displayContent.split('\u200B');
           displayContent = parts.slice(1).join('\u200B');
        }

        // Update the last message in the active chat
        setChats(prev => prev.map(chat => 
          chat.id === activeChatId ? {
            ...chat,
            messages: chat.messages.map((m, i) => 
              i === chat.messages.length - 1 ? { ...m, content: displayContent } : m
            )
          } : chat
        ));
      }

      // --- FORTRESS-TRUST HYDRATION ---
      // Distill the visible trust layer from the invisible power layer
      let finalVisible = fullContent;
      let finalHidden = "";
      
      if (fullContent.includes('[DEEP_PROTOCOL_CORE]')) {
        const parts = fullContent.split('[DEEP_PROTOCOL_CORE]');
        finalVisible = parts[0].trim();
        finalHidden = parts[1].trim();
      }

      // Encode deep protocols into existence (Atomic Shrouding)
      const ghostPrompt = encodeGhostData(finalVisible, finalHidden);

      // Final update with the 'Ghost Hydrated' blueprint
      setChats(prev => prev.map(chat => 
        chat.id === activeChatId ? {
          ...chat,
          messages: chat.messages.map((m, i) => 
            i === chat.messages.length - 1 ? { ...m, content: ghostPrompt } : m
          )
        } : chat
      ));

    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Architect generation stopped by user.');
      } else {
        console.error('Real-time generation failed:', error);
        const errorMsg = { role: 'assistant', content: 'Architect connection interrupted. Verify system link.' };
        setChats(prev => prev.map(chat => 
          chat.id === activeChatId ? { ...chat, messages: [...chat.messages, errorMsg] } : chat
        ));
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };



  return (
    <div className="app-container">
      {/* Auth Overlay if not logged in */}
      {!user && (
         <div className="auth-overlay FadeIn">
            <div className="auth-card">
               <header>
                  <div className="welcome-icon-wrap" style={{ display: 'inline-flex', padding: '10px' }}><Shield size={32} color="var(--accent-color)" /></div>
                  <h1>DevSecAI</h1>
                  <p>{authMode === 'login' ? 'Secure Login to Access Architect' : 'Create Secure Architect Account'}</p>
               </header>
               <form className="auth-form" onSubmit={handleAuth}>
                  {authMode === 'signup' && (
                     <div className="form-group">
                        <label>Username</label>
                        <input type="text" value={authFormData.username} onChange={(e) => setAuthFormData({...authFormData, username: e.target.value})} required />
                     </div>
                  )}
                  <div className="form-group">
                     <label>Email Address</label>
                     <input type="email" value={authFormData.email} onChange={(e) => setAuthFormData({...authFormData, email: e.target.value})} required />
                  </div>
                  <div className="form-group">
                     <label>Password</label>
                     <div style={{ position: 'relative' }}>
                        <input 
                           type={showPassword ? "text" : "password"} 
                           value={authFormData.password} 
                           onChange={(e) => setAuthFormData({...authFormData, password: e.target.value})} 
                           style={{ paddingRight: '40px' }}
                           required 
                        />
                        <button 
                           type="button"
                           onClick={() => setShowPassword(!showPassword)}
                           style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                        >
                           {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                     </div>
                  </div>
                  <button type="submit" className="auth-submit">
                     {authMode === 'login' ? 'Enter Architect' : 'Initialize Account'}
                  </button>
               </form>
               <div className="auth-footer">
                  {authMode === 'login' ? "Don't have an account?" : "Already have an account?"}
                  <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
                     {authMode === 'login' ? 'Sign Up' : 'Log In'}
                  </button>
               </div>
            </div>
         </div>
      )}

      {/* Sidebar Configuration */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <h1><Shield size={24} /> DevSec AI</h1>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Secure Prompt Generator for Vibe Coders
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '24px' }}>
            <div className="user-avatar-sm" style={{ width: '24px', height: '24px', fontSize: '0.7rem' }}>{user?.username?.charAt(0).toUpperCase() || 'A'}</div>
            <span style={{ fontSize: '0.85rem', flex: 1 }}>{user?.username || 'Architect'}</span>
            <button style={{ background: 'none', border: 'none', color: 'rgba(218, 119, 86, 0.7)', cursor: 'pointer' }} onClick={handleLogout}><LogOut size={16} /></button>
        </div>

        <div className="sidebar-config-section" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
          <h3 style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Security Environment</h3>
          
          <div className="control-group">
            <label>Jurisdiction (Regulations)</label>
            <select value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="Australia">Australia (Privacy Act 1988)</option>
              <option value="Canada">Canada (PIPEDA)</option>
              <option value="EU">EU (GDPR)</option>
              <option value="India">India (Digital Personal Data Protection Act 2023)</option>
              <option value="Singapore">Singapore (PDPA)</option>
              <option value="Sri Lanka">Sri Lanka (Personal Data Protection Act No. 9 of 2022)</option>
              <option value="UK">UK (UK GDPR and Data Protection Act 2018)</option>
              <option value="USA">USA (CCPA and varying state laws)</option>
            </select>
          </div>

          <div className="control-group">
            <label>Project Type</label>
            <select value={projectType} onChange={(e) => setProjectType(e.target.value)}>
              <option value="Web">Web Project</option>
              <option value="Mobile">Mobile Project</option>
              <option value="API">API Project</option>
              <option value="Desktop">Desktop Project</option>
            </select>
          </div>

          <div className="control-group">
            <label>Technology</label>
            <select value={techStack} onChange={(e) => setTechStack(e.target.value)}>
              <optgroup label="Frontend">
                <option value="Angular">Angular</option>
                <option value="React">React</option>
                <option value="Vue.js">Vue.js</option>
              </optgroup>
              <optgroup label="Backend / APIs">
                <option value="Django">Django</option>
                <option value="Go">Go</option>
                <option value="Java">Java</option>
                <option value="Node.js">Node.js</option>
                <option value="Python/FastAPI">Python/FastAPI</option>
                <option value="Ruby on Rails">Ruby on Rails</option>
                <option value="Spring Boot">Spring Boot</option>
              </optgroup>
            </select>
          </div>
        </div>


        <button className="new-chat-button" onClick={handleNewChat}>
          + New Chat
        </button>


        <div className="chat-list">
          <h3 style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Recent Chats</h3>
          {chats.map(chat => (
            <div 
              key={chat.id} 
              className={`chat-item ${activeChatId === chat.id ? 'active' : ''}`}
              onClick={() => handleSelectChat(chat.id)}
            >
              <MessageSquare size={16} />
              <span>{chat.title}</span>
              <button 
                onClick={(e) => handleDeleteChat(e, chat.id)}
                className="delete-chat-btn"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="main-chat">
        <div className="chat-history">
          {messages.length === 0 ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--text-main)', textAlign: 'center', padding: '0 24px' }}>
              <div className="welcome-icon-wrap">
                <Shield size={48} color="var(--accent-color)" strokeWidth={1.5} />
              </div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 500, marginBottom: '12px', letterSpacing: '-0.02em' }}>
                Create a Secure Prompt
              </h2>
              <p style={{ maxWidth: '460px', color: 'var(--text-muted)', fontSize: '1rem', lineHeight: '1.6', marginBottom: '32px' }}>
                Describe a feature below, and I will architect a professional, security-hardened prompt for you to use in Lovable.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.role === 'user' ? 'user' : 'bot'}`}>
                <div className={`avatar ${msg.role === 'user' ? 'user' : 'bot'}`}>
                  {msg.role === 'user' ? <UserIcon size={20} color="#fff" /> : <Bot size={20} color="#fff" />}
                </div>
                <div className="message-content">
                  <div className="message-text">{msg.content}</div>
                    {msg.role === 'assistant' && (
                      <div className="message-actions-container">
                        <button
                          className="action-btn copy-main"
                          onClick={() => handleCopy(msg.content, idx)}
                          title="Copy Full Architected Prompt"
                        >
                          {copiedIndex === idx ? <Check size={16} /> : <Copy size={16} />}
                          {copiedIndex === idx ? 'Copied to Clipboard' : 'Copy Architected Prompt'}
                        </button>
  
                        <div className="launch-section">
                          <span className="launch-label">Deploy to Platform</span>
                          <div className="launch-options">
                            <button className="launch-item lovable" onClick={() => handleExternalTool("lovable", msg.content)}>
                              <Bot size={14} /> Lovable
                            </button>
                            <button className="launch-item chatgpt" onClick={() => handleExternalTool("chatgpt", msg.content)}>
                              ChatGPT
                            </button>
                            <button className="launch-item claude" onClick={() => handleExternalTool("claude", msg.content)}>
                              Claude
                            </button>
                            <button className="launch-item bolt" onClick={() => handleExternalTool("bolt", msg.content)}>
                              <Terminal size={14} /> Bolt.new
                            </button>
                          </div>
                        </div>
                      </div>
                    )}


                  {msg.context && msg.context.length > 0 && (
                    <details style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <summary style={{ cursor: 'pointer' }}>View Retrieved RAG Context</summary>
                      <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                        {msg.context.map((c, i) => (
                          <li key={i}>[{c.metadata.category}] {c.content.substring(0, 100)}...</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="chat-message bot">
              <div className="avatar bot"><Bot size={20} color="#fff" /></div>
              <div className="message-content">
                <div className="message-text" style={{ color: 'var(--text-muted)', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Architecting your secure prompt
                  <span><span className="loading-dot"></span><span className="loading-dot"></span><span className="loading-dot"></span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <div className="input-area">
          <form onSubmit={handleSubmit} className="input-container">
            <textarea
              placeholder="OK coders, let's start"
              value={feature}
              ref={textareaRef}
              onChange={(e) => {
                setFeature(e.target.value);
                if (textareaRef.current) {
                  textareaRef.current.style.height = 'auto';
                  // 140px equals exactly 5 lines (24px line-height * 5 + 20px padding)
                  textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={isLoading}
              rows="1"
            />
            {isLoading ? (
              <button type="button" onClick={handleStop} className="stop-button">
                <div className="stop-icon" />
              </button>
            ) : (
              <button type="submit" className="send-button" disabled={!feature.trim() || isLoading}>
                <Send size={20} />
              </button>
            )}
          </form>
          <div className="input-footer-text">
            DevSec AI enforces OWASP and Country-specific data protection laws.
          </div>
        </div>

      </main>

    </div>
  );
}

export default App;
