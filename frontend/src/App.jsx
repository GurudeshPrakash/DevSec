import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Shield, Copy, Check, Bot, User as UserIcon, Trash2, MessageSquare, Lock, Key, LogOut, Eye, EyeOff } from 'lucide-react';
import './index.css';

function App() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const messagesEndRef = useRef(null);

  // Auth & View State
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [authFormData, setAuthFormData] = useState({ username: '', email: '', password: '' });

  // Form State
  const [projectType, setProjectType] = useState('Web Application');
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
                projectType: c.projectConfig?.projectType || 'Web Application',
                techStack: c.projectConfig?.techStack || 'React',
                country: c.projectConfig?.country || 'USA',
                timestamp: c.updatedAt
            })));
            setActiveChatId(data[0]._id);
            setProjectType(data[0].projectConfig?.projectType || 'Web Application');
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
      projectType: 'Web Application',
      techStack: 'React',
      country: 'USA',
      timestamp: new Date().toISOString()
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newId);
    setProjectType('Web Application');
    setTechStack('React');
    setCountry('USA');
    setFeature('');
  };

  const handleSelectChat = (id) => {
    const selected = chats.find(c => c.id === id);
    if (selected) {
      setActiveChatId(id);
      setProjectType(selected.projectType || 'Web Application');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feature.trim()) return;

    const userMsg = {
      role: 'user',
      content: `I need a secure development prompt for a ${projectType} project using ${techStack}. Feature: ${feature}. Jurisdiction: ${country}.`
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

    try {
      const response = await axios.post('http://localhost:8000/generate', {
        project_type: projectType,
        tech_stack: techStack,
        feature: feature,
        country: country,
        history: [...activeChat.messages, userMsg]
      }, { timeout: 300000 });

      const aiMsg = {
        role: 'assistant',
        content: response.data.secure_prompt,
        context: response.data.retrieved_context
      };

      // Atomic state update and backend sync
      setChats(prev => {
        const updated = prev.map(chat => 
          chat.id === activeChatId ? { ...chat, messages: [...chat.messages, aiMsg] } : chat
        );
        
        const token = localStorage.getItem('devsec_token');
        if (token) {
          const current = updated.find(c => c.id === activeChatId);
          if (current) {
            axios.post('http://localhost:5000/api/chats', {
              id: activeChatId,
              title: current.title,
              messages: current.messages,
              projectConfig: { projectType, techStack, country }
            }, {
              headers: { Authorization: `Bearer ${token}` }
            }).then(res => {
              if (activeChatId.length !== 24) {
                setChats(p => p.map(c => c.id === activeChatId ? { ...c, id: res.data._id } : c));
                setActiveChatId(res.data._id);
              }
            }).catch(err => console.error('Cloud Sync Failed:', err));
          }
        }
        return updated;
      });

    } catch (error) {
      console.error('Submission error:', error);
      let errorMessage = 'Connection failed. Verify API status at :8000.';
      
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Network Error: Cannot reach the backend. If you just saved a file, the model might be reloading (this takes ~60s).';
      } else if (error.response?.status === 503) {
        errorMessage = 'Model is still loading. Please wait 1-2 minutes and try again.';
      }
      
      const errorMsg = { role: 'assistant', content: errorMessage };
      setChats(prev => prev.map(chat => 
        chat.id === activeChatId ? { ...chat, messages: [...chat.messages, errorMsg] } : chat
      ));
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className="app-container">
      {/* Auth Overlay if not logged in */}
      {!user && (
         <div className="auth-overlay FadeIn">
            <div className="auth-card" style={{ width: '100%', margin: 0 }}>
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '16px' }}>
            <div className="user-avatar-sm" style={{ width: '24px', height: '24px', fontSize: '0.7rem' }}>{user?.username?.charAt(0).toUpperCase() || 'A'}</div>
            <span style={{ fontSize: '0.85rem', flex: 1 }}>{user?.username || 'Architect'}</span>
            <button style={{ background: 'none', border: 'none', color: 'rgba(218, 119, 86, 0.7)', cursor: 'pointer' }} onClick={handleLogout}><LogOut size={16} /></button>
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

        <div style={{ marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Configuration</h3>
          <div className="control-group">
            <label>Project Type</label>
            <select value={projectType} onChange={(e) => setProjectType(e.target.value)}>
              <option>Web Application</option>
              <option>REST API</option>
              <option>Mobile Backend</option>
              <option>Cloud Service</option>
              <option>Microservices Platform</option>
              <option>E-Commerce System</option>
              <option>Healthcare System</option>
              <option>Banking System</option>
              <option>IoT Backend</option>
              <option>SaaS Platform</option>
            </select>
          </div>

          <div className="control-group">
            <label>Technology Stack</label>
            <select value={techStack} onChange={(e) => setTechStack(e.target.value)}>
              <option>React</option>
              <option>Angular</option>
              <option>Vue.js</option>
              <option>Node.js</option>
              <option>Python/FastAPI</option>
              <option>Django</option>
              <option>Go</option>
              <option>Java</option>
              <option>Spring Boot</option>
              <option>Ruby on Rails</option>
            </select>
          </div>

          <div className="control-group">
            <label>Deployment Country (Jurisdiction)</label>
            <select value={country} onChange={(e) => setCountry(e.target.value)}>
              <option>Sri Lanka</option>
              <option>EU</option>
              <option>USA</option>
              <option>UK</option>
              <option>Singapore</option>
              <option>Australia</option>
              <option>Canada</option>
              <option>India</option>
            </select>
          </div>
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
                Configure your project in the sidebar. Describe a feature below, and I will architect a professional, security-hardened prompt for you.
              </p>

              {/* Request Preview Card */}
              <div className="preview-card" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '20px', textAlign: 'left', width: '100%', maxWidth: '500px' }}>
                <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--accent-color)', letterSpacing: '0.1em', marginBottom: '12px' }}>Current Configuration</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PROJECT</div>
                    <div style={{ fontSize: '0.9rem' }}>{projectType} • {techStack}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>COMPLIANCE</div>
                    <div style={{ fontSize: '0.9rem' }}>{country} Standards</div>
                  </div>
                </div>
                <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '4px' }}>OBJECTIVE</div>
                  <div style={{ fontSize: '0.9rem', color: feature ? 'var(--text-main)' : 'rgba(255,255,255,0.2)', fontStyle: feature ? 'normal' : 'italic' }}>
                    {feature || 'Waiting for feature description...'}
                  </div>
                </div>
              </div>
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
                    <button
                      className="copy-button"
                      onClick={() => handleCopy(msg.content, idx)}
                      title="Copy Prompt"
                    >
                      {copiedIndex === idx ? <Check size={16} color="var(--accent-color)" /> : <Copy size={16} />}
                      {copiedIndex === idx ? 'Copied!' : 'Copy Prompt'}
                    </button>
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
            <input
              type="text"
              placeholder="Describe the feature you need (e.g. JWT Auth with 2FA, Stripe Integration)..."
              value={feature}
              onChange={(e) => setFeature(e.target.value)}
              disabled={isLoading}
            />
            <button type="submit" className="send-button" disabled={!feature.trim() || isLoading}>
              <Send size={20} />
            </button>
          </form>
          <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            DevSec AI enforces OWASP and Country-specific data protection laws.
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
