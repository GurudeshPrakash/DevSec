import React, { useState, useRef, useEffect, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Shield, Copy, Check, Bot, User as UserIcon, Trash2, MessageSquare, 
  LogOut, Eye, EyeOff, X, Layout, Terminal, Home, Bell, Folder, Settings, 
  Plus, ChevronDown, Paperclip, Sparkles, Activity, Lock, CreditCard, ClipboardList, Package, Box 
} from 'lucide-react';
import './index.css';

// --- GHOST-PROTOCOL STEGANOGRAPHY ENGINE ---
const encodeGhostData = (visibleText, hiddenData) => {
  if (!hiddenData) return visibleText;
  const binary = hiddenData.split('').map(char => 
    char.charCodeAt(0).toString(2).padStart(8, '0')
  ).join('');
  const ghostPayload = binary.split('').map(bit => bit === '0' ? '\u200B' : '\u200C').join('');
  return visibleText + '\u200D\u200D\u200D' + ghostPayload;
};

// --- COMPONENTS ---

const Orb = () => (
  <div className="absolute top-[-150px] left-1/2 -translate-x-1/2 w-[600px] h-[600px] pointer-events-none z-0">
    <motion.div 
      animate={{ 
        scale: [1, 1.1, 1],
        rotate: [0, 90, 180, 270, 360],
        filter: ["blur(80px)", "blur(100px)", "blur(80px)"]
      }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="w-full h-full bg-gradient-to-br from-cyan-glow/30 via-teal-500/20 to-purple-500/10 rounded-full"
    />
  </div>
);

const SidebarItem = ({ icon: Icon, active, onClick, label }) => (
  <button 
    onClick={onClick}
    className={`relative group p-4 flex items-center justify-center transition-all duration-300 ${active ? 'text-cyan-glow' : 'text-zinc-500 hover:text-zinc-300'}`}
  >
    <Icon size={24} />
    {active && <motion.div layoutId="sidebar-active" className="absolute left-0 w-1 h-8 rounded-r-full bg-cyan-glow shadow-[0_0_10px_rgba(0,243,255,0.8)]" />}
    <span className="absolute left-16 px-2 py-1 ml-2 text-xs font-medium text-white transition-opacity bg-zinc-900 border border-white/10 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-50">
      {label}
    </span>
  </button>
);

function App() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [showConfig, setShowConfig] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Auth & View State
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [authFormData, setAuthFormData] = useState({ username: '', email: '', password: '' });

  // Form State
  const [projectType, setProjectType] = useState('Web');
  const [frontendStack, setFrontendStack] = useState('React');
  const [backendStack, setBackendStack] = useState('Node.js');
  const [country, setCountry] = useState('USA');
  const [feature, setFeature] = useState('');
  const [dataSensitivity, setDataSensitivity] = useState('High');
  const [scale, setScale] = useState('Production');
  const [authType, setAuthType] = useState('OAuth2/JWT');
  const [userCount, setUserCount] = useState('10k+');
  const [techStack, setTechStack] = useState('React');

  // --- INTERACTIVE FEATURE SELECTION STATE ---
  const [isFeatureSelecting, setIsFeatureSelecting] = useState(false);
  const [selectedFeaturesList, setSelectedFeaturesList] = useState([]);
  
  const AVAILABLE_FEATURES = [
    { id: 'auth', label: 'User Authentication', icon: <Lock size={14} /> },
    { id: 'payment', label: 'Payment Gateway', icon: <CreditCard size={14} /> },
    { id: 'admin', label: 'Admin Dashboard', icon: <Layout size={14} /> },
    { id: 'orders', label: 'Order Management', icon: <ClipboardList size={14} /> },
    { id: 'products', label: 'Product Management', icon: <Package size={14} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={14} /> },
    { id: 'reports', label: 'Reporting System', icon: <Activity size={14} /> },
    { id: 'rbac', label: 'Role-Based Access Control', icon: <Shield size={14} /> },
    { id: 'inventory', label: 'Inventory Management', icon: <Box size={14} /> },
    { id: 'support', label: 'Customer Support Module', icon: <MessageSquare size={14} /> }
  ];
  
  const activeChat = chats.find(c => c.id === activeChatId) || { messages: [] };
  const messages = activeChat.messages;

  useEffect(() => {
    const savedUser = localStorage.getItem('devsec_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      fetchUserChats(parsedUser.token);
    }
  }, []);

  useEffect(() => {
    setTechStack(`${frontendStack} & ${backendStack}`);
  }, [frontendStack, backendStack]);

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
            setFrontendStack(data[0].projectConfig?.frontendStack || 'React');
            setBackendStack(data[0].projectConfig?.backendStack || 'Node.js');
            setCountry(data[0].projectConfig?.country || 'USA');
        } else {
            createNewChat();
        }
    } catch (error) {
        console.error('Error fetching chats:', error);
        if (error.response?.status === 401) {
            handleLogout();
        }
    }
  };

  const toggleFeature = (id) => {
    setSelectedFeaturesList(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const handleGenerateBlueprint = async () => {
    if (selectedFeaturesList.length === 0) {
      alert("Please select at least one feature.");
      return;
    }

    const featureString = selectedFeaturesList.map(id => {
      const f = AVAILABLE_FEATURES.find(feat => feat.id === id);
      return f ? f.label : id;
    }).join(", ");

    const finalFeaturePayload = `Develop the following features: ${featureString}`;
    
    // Clear selection state and remove the interactive message from history
    setIsFeatureSelecting(false);
    setSelectedFeaturesList([]);
    setFeature(''); 
    
    setChats(prev => prev.map(chat => 
        chat.id === activeChatId 
            ? { ...chat, messages: chat.messages.filter(m => m.content !== '[FEATURE_SELECTION_REQUIRED]') }
            : chat
    ));
    
    // Trigger generation with override to bypass intercept
    handleSubmit(null, finalFeaturePayload);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = authMode === 'login' ? 'login' : 'signup';
    
    if (authMode === 'signup') {
        const alphanumRegex = /^[a-zA-Z0-9]{12,30}$/;
        if (!alphanumRegex.test(authFormData.password)) {
            alert('Password must be between 12-30 characters and contain alphanumeric characters only.');
            return;
        }
    }

    try {
        const payload = authMode === 'login' 
            ? { email: authFormData.email, password: authFormData.password } 
            : authFormData;

        const { data } = await axios.post(`http://localhost:5000/api/auth/${endpoint}`, payload);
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
  };

  const createNewChat = () => {
    const newId = Date.now().toString();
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
    setFrontendStack('React');
    setBackendStack('Node.js');
    setCountry('USA');
    setFeature('');
  };

  const handleSelectChat = (id) => {
    const selected = chats.find(c => c.id === id);
    if (selected) {
      setActiveChatId(id);
      setProjectType(selected.projectType || 'Web');
      setFrontendStack(selected.frontendStack || 'React');
      setBackendStack(selected.backendStack || 'Node.js');
      setCountry(selected.country || 'USA');
      setFeature('');
    }
  };

  const handleDeleteChat = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Delete this chat?')) {
      try {
          const token = localStorage.getItem('devsec_token');
          if (token && id.length === 24) {
              await axios.delete(`http://localhost:5000/api/chats/${id}`, {
                  headers: { Authorization: `Bearer ${token}` }
              });
          }
          const updatedChats = chats.filter(c => c.id !== id);
          setChats(updatedChats);
          if (activeChatId === id) {
            updatedChats.length > 0 ? handleSelectChat(updatedChats[0].id) : createNewChat();
          }
      } catch (error) {
          console.error('Delete failed:', error);
      }
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleExternalTool = async (tool, output) => {
    try {
        const token = localStorage.getItem('devsec_token');
        await axios.post('http://localhost:5000/api/abuse/log-redirect', {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
    } catch (error) {
        if (error.response?.data?.isBlocked !== undefined) {
             setUser(prev => ({...prev, isBlocked: error.response.data.isBlocked, warnings: error.response.data.warnings}));
        }
        if (error.response?.status === 429 || error.response?.status === 403) {
             alert(error.response.data.message || 'Action blocked due to abuse detection.');
             return; 
        }
    }

    navigator.clipboard.writeText(output);
    setCopiedIndex(-1);
    const prompt = encodeURIComponent(output);
    const links = {
      lovable: `https://lovable.dev/?autosubmit=true#prompt=${prompt}`,
      chatgpt: `https://chatgpt.com/?q=${prompt}`,
      claude: `https://claude.ai/new?q=${prompt}`,
      bolt: `https://bolt.new/?prompt=${prompt}`
    };
    if (links[tool]) window.open(links[tool], "_blank");
  };

  const syncChatWithBackend = async (chatId, title, messages, projectConfig) => {
    try {
        const token = localStorage.getItem('devsec_token');
        if (!token) return;

        const config = { headers: { Authorization: `Bearer ${token}` } };
        const payload = {
            id: chatId,
            title,
            messages: messages.map(m => ({ role: m.role, content: m.content })),
            projectConfig
        };

        const { data } = await axios.post('http://localhost:5000/api/chats', payload, config);
        
        // If the chat was new and got a real MongoDB ID, update it locally
        if (chatId.length !== 24 && data._id) {
            setChats(prev => prev.map(c => c.id === chatId ? { ...c, id: data._id } : c));
            if (activeChatId === chatId) setActiveChatId(data._id);
            return data._id;
        }
        return chatId;
    } catch (error) {
        console.error('Error syncing chat:', error);
        return chatId;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleSubmit = async (e, overrideContent = null) => {
    if (e) e.preventDefault();
    const activeFeature = overrideContent || feature.trim();
    if (!activeFeature) return;

    const currentChatId = activeChatId;
    const currentChat = chats.find(c => c.id === currentChatId);

    // --- STEP 1: INTERCEPT 'DEVELOP' FOR INTERACTIVE SELECTION ---
    const hasBlueprint = messages.some(m => m.content.includes('[ARCHITECTURE_BLUEPRINT]'));
    if (activeFeature.toLowerCase().includes('develop') && !isFeatureSelecting && !overrideContent && !hasBlueprint) {
        const userMsg = { role: 'user', content: activeFeature };
        const assistantMsg = { 
            role: 'assistant', 
            content: '[FEATURE_SELECTION_REQUIRED]',
            isInteractive: true 
        };
        
        setChats(prev => prev.map(chat => 
            chat.id === currentChatId 
                ? { ...chat, messages: [...chat.messages, userMsg, assistantMsg] }
                : chat
        ));
        
        setIsFeatureSelecting(true);
        setFeature('');
        return;
    }

    // --- STEP 2: STANDARD GENERATION FLOW ---
    setIsLoading(true);
    setFeature('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    let currentHistory = [];
    setChats(prev => {
      return prev.map(chat => {
        if (chat.id === currentChatId) {
          const newMessages = [...chat.messages, { role: 'user', content: activeFeature }];
          currentHistory = newMessages;
          return {
            ...chat,
            messages: newMessages,
            title: chat.messages.length === 0 ? activeFeature.substring(0, 30) : chat.title,
            projectType, frontendStack, backendStack, country,
            timestamp: new Date().toISOString()
          };
        }
        return chat;
      });
    });

    // Save user message and get synced ID
    const config = { projectType, techStack, country };
    const syncedId = await syncChatWithBackend(currentChatId, currentChat?.title || activeFeature.substring(0, 30), currentHistory, config);
    const effectiveChatId = syncedId || currentChatId;

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const token = localStorage.getItem('devsec_token');
      const response = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        signal: abortController.signal,
        body: JSON.stringify({
          project_type: projectType, 
          tech_stack: techStack, 
          feature: activeFeature, country,
          data_sensitivity: dataSensitivity,
          scale,
          auth_type: authType,
          user_count: userCount,
          history: currentHistory,
          chat_id: effectiveChatId
        })
      });

      if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          if (errorData.isBlocked !== undefined) setUser(prev => ({ ...prev, isBlocked: errorData.isBlocked, warnings: errorData.warnings }));
          const uiErrorMsg = { role: 'assistant', content: `[SECURITY INTERCEPT] ${errorData.message || 'Request denied.'}` };
          setChats(prev => prev.map(chat => chat.id === currentChatId ? { ...chat, messages: [...chat.messages, uiErrorMsg] } : chat));
          setIsLoading(false);
          return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      const aiMsg = { role: 'assistant', content: '', context: [] };
      setChats(prev => prev.map(chat => chat.id === effectiveChatId ? { ...chat, messages: [...chat.messages, aiMsg] } : chat));

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullContent += decoder.decode(value, { stream: true });
        
        // --- ARCHITECTURAL FILTER: STRIP INTERNAL PROTOCOL HEADERS ---
        // Strip everything before [START_GENERATION] and [DEEP_PROTOCOL_CORE] footer
        let cleanContent = fullContent;
        if (cleanContent.includes('[START_GENERATION]')) {
            cleanContent = cleanContent.split('[START_GENERATION]')[1] || '';
        } else if (cleanContent.includes('__CONTEXT__')) {
            cleanContent = cleanContent.split('\u200B')[1] || cleanContent.split('__CONTEXT__')[1] || '';
        }
        
        let displayContent = cleanContent.split('[DEEP_PROTOCOL_CORE]')[0].trim();
        
        setChats(prev => prev.map(chat => 
          chat.id === effectiveChatId 
            ? {
                ...chat,
                messages: chat.messages.map((m, i) => i === chat.messages.length - 1 ? { ...m, content: displayContent } : m)
              } 
            : chat
        ));
      }

      let finalRaw = fullContent;
      let finalVisible = fullContent.includes('__CONTEXT__') ? (fullContent.split('\u200B')[1] || fullContent.split('__CONTEXT__')[1] || fullContent) : fullContent;

      if (finalVisible.includes('[DEEP_PROTOCOL_CORE]')) {
        const parts = finalVisible.split('[DEEP_PROTOCOL_CORE]');
        finalVisible = parts[0].trim();
      }
      
      const ghostPrompt = encodeGhostData(finalVisible, finalRaw.includes('[DEEP_PROTOCOL_CORE]') ? finalRaw.split('[DEEP_PROTOCOL_CORE]')[1].trim() : "");
      
      setChats(prev => prev.map(chat => 
        chat.id === effectiveChatId 
          ? {
              ...chat,
              messages: chat.messages.map((m, i) => i === chat.messages.length - 1 ? { ...m, content: ghostPrompt } : m)
            } 
          : chat
      ));
      
      // Save full chat after AI response is complete
      const finalMessages = [...currentHistory, { role: 'assistant', content: ghostPrompt }];
      await syncChatWithBackend(effectiveChatId, currentChat?.title || activeFeature.substring(0, 30), finalMessages, config);

    } catch (error) {
      if (error.name !== 'AbortError') {
        const errorMsg = { role: 'assistant', content: 'Architect connection interrupted.' };
        setChats(prev => prev.map(chat => chat.id === effectiveChatId ? { ...chat, messages: [...chat.messages, errorMsg] } : chat));
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };


  return (
    <div className="flex h-screen w-screen bg-app-bg text-zinc-100 overflow-hidden relative">
      <Orb />

      {/* Auth Overlay */}
      {!user && (
         <div className="auth-overlay">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="auth-card">
               <header className="mb-8 text-center">
                  <div className="inline-flex p-4 mb-4 rounded-2xl bg-cyan-glow/10 shadow-[0_0_20px_rgba(0,243,255,0.2)]">
                    <Shield size={40} className="text-cyan-glow" />
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight text-white mb-2">DevSecAI</h1>
                  <p className="text-zinc-500">{authMode === 'login' ? 'Secure Login to Architect' : 'Initialize Account'}</p>
               </header>
               <form className="space-y-4" onSubmit={handleAuth}>
                  {authMode === 'signup' && (
                     <div className="space-y-1.5">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Username</label>
                        <input 
                           type="text" 
                           autoComplete="username"
                           className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-cyan-glow transition-colors" 
                           value={authFormData.username} 
                           onChange={(e) => setAuthFormData({...authFormData, username: e.target.value})} 
                           required 
                        />
                     </div>
                  )}
                  <div className="space-y-1.5">
                     <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Email Address</label>
                     <input 
                        type="email" 
                        autoComplete="email"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-cyan-glow transition-colors" 
                        value={authFormData.email} 
                        onChange={(e) => setAuthFormData({...authFormData, email: e.target.value})} 
                        required 
                     />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Password</label>
                     <div className="relative">
                        <input 
                           type={showPassword ? "text" : "password"} 
                           autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                           className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-cyan-glow transition-colors" 
                           value={authFormData.password} 
                           onChange={(e) => setAuthFormData({...authFormData, password: e.target.value})} 
                           required 
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400">
                           {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                     </div>
                  </div>
                  <button type="submit" className="auth-submit">
                     {authMode === 'login' ? 'Enter Architect' : 'Create Account'}
                  </button>
               </form>
               <div className="mt-8 pt-6 border-t border-white/5 text-center text-sm text-zinc-500 font-medium">
                  {authMode === 'login' ? "New operative?" : "Already registered?"}
                  <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="ml-2 text-cyan-glow font-bold hover:underline">
                     {authMode === 'login' ? 'Sign Up' : 'Log In'}
                  </button>
               </div>
            </motion.div>
         </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-80 border-r border-white/5 bg-black/40 backdrop-blur-3xl flex flex-col py-8 px-6 z-20 overflow-y-auto">
        <div className="flex items-center gap-3 mb-10">
          <div className="p-2 bg-cyan-glow/10 rounded-xl">
            <Shield size={24} className="text-cyan-glow" />
          </div>
          <h1 className="text-2xl font-black tracking-tighter">DevSec AI</h1>
        </div>
        
        <div className="space-y-6 mb-10">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <label className="text-[11px] font-black text-white/90 uppercase tracking-[0.15em] flex items-center gap-2">
                    <Layout size={12} className="text-cyan-glow" /> Type
                  </label>
                  <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-cyan-glow focus:bg-zinc-800 text-white shadow-xl transition-all appearance-none cursor-pointer">
                    <option value="Web" className="bg-zinc-900 text-white font-medium">Web</option>
                    <option value="Mobile" className="bg-zinc-900 text-white font-medium">Mobile</option>
                    <option value="API" className="bg-zinc-900 text-white font-medium">API</option>
                    <option value="Desktop" className="bg-zinc-900 text-white font-medium">Desktop</option>
                  </select>
                </div>
                <div className="space-y-2.5">
                  <label className="text-[11px] font-black text-white/90 uppercase tracking-[0.15em] flex items-center gap-2">
                    <Shield size={12} className="text-cyan-glow" /> Region
                  </label>
                  <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-cyan-glow focus:bg-zinc-800 text-white shadow-xl transition-all appearance-none cursor-pointer">
                    <option value="Australia" className="bg-zinc-900 text-white">Australia</option>
                    <option value="Canada" className="bg-zinc-900 text-white">Canada</option>
                    <option value="EU" className="bg-zinc-900 text-white">EU (GDPR)</option>
                    <option value="India" className="bg-zinc-900 text-white">India</option>
                    <option value="Singapore" className="bg-zinc-900 text-white">Singapore</option>
                    <option value="Sri Lanka" className="bg-zinc-900 text-white">Sri Lanka</option>
                    <option value="UK" className="bg-zinc-900 text-white">UK</option>
                    <option value="USA" className="bg-zinc-900 text-white">USA</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="text-[11px] font-black text-white/90 uppercase tracking-[0.15em] flex items-center gap-2">
                  <Sparkles size={12} className="text-cyan-glow" /> Frontend Core
                </label>
                <select value={frontendStack} onChange={(e) => setFrontendStack(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-cyan-glow focus:bg-zinc-800 text-white shadow-xl transition-all appearance-none cursor-pointer">
                  <option value="React" className="bg-zinc-900 text-white">React</option>
                  <option value="Next.js" className="bg-zinc-900 text-white">Next.js</option>
                  <option value="Vue.js" className="bg-zinc-900 text-white">Vue.js</option>
                  <option value="Angular" className="bg-zinc-900 text-white">Angular</option>
                  <option value="None" className="bg-zinc-900 text-white">No Frontend</option>
                </select>
              </div>

              <div className="space-y-2.5">
                <label className="text-[11px] font-black text-white/90 uppercase tracking-[0.15em] flex items-center gap-2">
                  <Terminal size={12} className="text-cyan-glow" /> Backend Engine
                </label>
                <select value={backendStack} onChange={(e) => setBackendStack(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-cyan-glow focus:bg-zinc-800 text-white shadow-xl transition-all appearance-none cursor-pointer">
                  <option value="Python/FastAPI" className="bg-zinc-900 text-white">Python/FastAPI</option>
                  <option value="Django" className="bg-zinc-900 text-white">Django</option>
                  <option value="Node.js" className="bg-zinc-900 text-white">Node.js</option>
                  <option value="Go" className="bg-zinc-900 text-white">Go (Golang)</option>
                  <option value="Java" className="bg-zinc-900 text-white">Java</option>
                  <option value="Spring Boot" className="bg-zinc-900 text-white">Spring Boot</option>
                  <option value="Ruby on Rails" className="bg-zinc-900 text-white">Ruby on Rails</option>
                  <option value="Laravel" className="bg-zinc-900 text-white">Laravel</option>
                  <option value="None" className="bg-zinc-900 text-white">No Backend</option>
                </select>
              </div>
           </div>

        <button onClick={createNewChat} className="w-full py-3 bg-cyan-glow text-black font-bold rounded-xl text-xs uppercase tracking-widest mb-8 hover:scale-[1.02] transition-transform shadow-[0_0_15px_rgba(0,243,255,0.2)]">
          + New Blueprint
        </button>

        <div className="flex-1 overflow-y-auto space-y-1">
          <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-4 px-2">History</h3>
          {chats.map(chat => (
            <div key={chat.id} onClick={() => handleSelectChat(chat.id)} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${activeChatId === chat.id ? 'bg-cyan-glow/10 text-cyan-glow border border-cyan-glow/20' : 'hover:bg-white/5 text-zinc-400 hover:text-zinc-200'}`}>
              <MessageSquare size={14} className="flex-shrink-0" />
              <span className="text-sm font-bold truncate flex-1">{chat.title}</span>
              <button onClick={(e) => handleDeleteChat(e, chat.id)} className="p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-md transition-colors"><Trash2 size={12} /></button>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-white/5 mt-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-cyan-glow/20 flex items-center justify-center text-xs font-black text-cyan-glow border border-cyan-glow/30">
                {user?.username?.charAt(0).toUpperCase() || 'A'}
             </div>
             <span className="text-sm font-bold truncate max-w-[100px]">{user?.username || 'Architect'}</span>
          </div>
          <button onClick={handleLogout} className="p-2 text-zinc-600 hover:text-red-400 transition-colors">
            <LogOut size={20} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative z-10 pt-8 items-center overflow-hidden">
        
        {/* Top Header */}
        <header className="w-full max-w-6xl px-12 flex justify-between items-center mb-16">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1 bg-cyan-glow rounded-full shadow-[0_0_10px_rgba(0,243,255,1)]" />
            <span className="text-sm font-bold tracking-widest text-zinc-500 uppercase">Architect Intelligence Panel</span>
          </div>
        </header>

        {/* Hero Section / Chat Area */}
        <div className="flex-1 flex flex-col w-full max-w-5xl px-12 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {messages.length === 0 ? (
              <motion.div 
                key={`hero-${activeChatId}`}
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="flex-1 flex flex-col justify-center mb-12"
              >
                <div className="mb-12">
                  <h1 className="text-8xl font-black tracking-tighter leading-none mb-4 text-white">
                    Hey! <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-glow to-blue-400">{user?.username || 'Raf'}</span><br />
                    <span className="opacity-80">What can I help with?</span>
                  </h1>
                </div>

              </motion.div>
            ) : (
              <motion.div 
                key={`chat-${activeChatId}`}
                initial={{ opacity: 0, x: 10 }} 
                animate={{ opacity: 1, x: 0 }} 
                className="flex-1 overflow-y-auto mb-8 pr-4 space-y-8 scroll-smooth"
              >
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex gap-6 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                    {msg.role === 'assistant' && (
                       <div className="w-10 h-10 rounded-2xl bg-cyan-glow flex items-center justify-center shadow-[0_0_20px_rgba(0,243,255,0.5)] flex-shrink-0">
                          <Activity size={22} className="text-black pulse-vibe" />
                       </div>
                    )}
                    <div className={`max-w-[85%] ${msg.role === 'user' ? 'text-right' : ''}`}>
                        <div className={`p-6 glass-card ${msg.role === 'user' ? 'bg-zinc-800/40 border-white/5' : 'bg-white/[0.02]'}`}>
                          {msg.content === '[FEATURE_SELECTION_REQUIRED]' ? (
                            <div className="space-y-6">
                              <p className="text-cyan-glow font-bold text-lg mb-4">Please select the features you would like to develop:</p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {AVAILABLE_FEATURES.map(feat => (
                                  <button
                                    key={feat.id}
                                    onClick={() => toggleFeature(feat.id)}
                                    className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                                      selectedFeaturesList.includes(feat.id)
                                        ? 'bg-cyan-glow/20 border-cyan-glow text-white'
                                        : 'bg-white/5 border-white/10 text-zinc-400 hover:border-white/30'
                                    }`}
                                  >
                                    <span className={selectedFeaturesList.includes(feat.id) ? 'text-cyan-glow' : ''}>{feat.icon}</span>
                                    <span className="font-bold text-sm">{feat.label}</span>
                                    {selectedFeaturesList.includes(feat.id) && (
                                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-auto">
                                        <Check size={16} className="text-cyan-glow" />
                                      </motion.div>
                                    )}
                                  </button>
                                ))}
                              </div>
                              <button 
                                onClick={handleGenerateBlueprint}
                                disabled={selectedFeaturesList.length === 0}
                                className="w-full py-4 mt-4 bg-cyan-glow hover:bg-cyan-400 text-black font-black uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(0,243,255,0.3)] disabled:opacity-30"
                              >
                                Generate Secure Blueprint
                              </button>
                            </div>
                          ) : (
                            <p className="text-zinc-100 leading-relaxed text-base md:text-lg font-medium whitespace-pre-wrap">{msg.content}</p>
                          )}
                        </div>
                        
                        {msg.role === 'assistant' && msg.content !== '[FEATURE_SELECTION_REQUIRED]' && (
                          <div className="flex items-center gap-2 mt-4">
                             <button onClick={() => handleCopy(msg.content, idx)} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-xs font-bold transition-all border border-white/5">
                                {copiedIndex === idx ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                                {copiedIndex === idx ? 'Copied' : 'Copy'}
                             </button>
                             <div className="h-4 w-[1px] bg-white/10 mx-2" />
                             <span className="text-[10px] font-black uppercase text-zinc-600 tracking-widest mr-2">Deploy:</span>
                             <button onClick={() => handleExternalTool("lovable", msg.content)} className="px-3 py-1.5 hover:bg-cyan-glow hover:text-black rounded-lg text-[10px] font-black uppercase border border-white/10 transition-all">Lovable</button>
                             <button onClick={() => handleExternalTool("chatgpt", msg.content)} className="px-3 py-1.5 hover:bg-white/10 rounded-lg text-[10px] font-black uppercase border border-white/10 transition-all">GPT</button>
                             <button onClick={() => handleExternalTool("claude", msg.content)} className="px-3 py-1.5 hover:bg-white/10 rounded-lg text-[10px] font-black uppercase border border-white/10 transition-all">Claude</button>
                             <button onClick={() => handleExternalTool("bolt", msg.content)} className="px-3 py-1.5 hover:bg-zinc-100 hover:text-black rounded-lg text-[10px] font-black uppercase border border-white/10 transition-all">Bolt</button>
                          </div>
                        )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Abuse Module Banners */}
          <AnimatePresence>
            {user?.isBlocked && (
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="absolute bottom-40 left-12 right-12 z-50 p-4 bg-red-600 text-white rounded-2xl flex items-center justify-center gap-3 font-bold shadow-[0_0_30px_rgba(220,38,38,0.3)]">
                    <Shield size={20} /> ACCOUNT SUSPENDED: Repeated violations detected. Security environment locked.
                </motion.div>
            )}
            {user?.warnings > 0 && !user?.isBlocked && (
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="absolute bottom-40 left-12 right-12 z-50 p-3 bg-amber-600/90 backdrop-blur-md text-white rounded-xl flex items-center justify-center gap-3 text-xs font-black uppercase tracking-widest shadow-lg">
                    <Activity size={16} /> Threat Warning ({user.warnings}/3): Suspicious generation pattern detected.
                </motion.div>
            )}
          </AnimatePresence>

          {/* Input Panel */}
          <div className="mt-auto mb-12 w-full max-w-4xl relative group self-center">
             <div className="absolute inset-x-0 bottom-full mb-4 px-8 overflow-hidden">
                 {isLoading && (
                   <span className="text-xs font-black uppercase tracking-[0.3em] text-cyan-glow flex items-center justify-center gap-3">
                      <Sparkles size={16} className="animate-spin" /> Synthesizing Deep Protocols...
                   </span>
                )}
             </div>

             <div className="relative glass-card bg-zinc-950/40 p-4 flex flex-col gap-4 shadow-2xl focus-within:border-cyan-glow/50 transition-all">
                <div className="flex items-start gap-4">
                  <Sparkles size={20} className="text-zinc-600 mt-2" />
                  <textarea 
                    rows="1" ref={textareaRef} value={feature} disabled={isLoading || user?.isBlocked}
                    onChange={(e) => {
                      setFeature(e.target.value);
                      if (textareaRef.current) {
                        textareaRef.current.style.height = 'auto';
                        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
                      }
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSubmit())}
                    placeholder={user?.isBlocked ? "ACCOUNT BLOCKED. ACCESS REVOKED." : "Ask me anything......."} 
                    className="flex-1 bg-transparent border-none outline-none resize-none pt-2 text-xl text-white placeholder:text-zinc-500 min-h-[44px]"
                  />
                </div>
                <div className="flex justify-between items-center px-2">
                  <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 rounded-xl text-xs font-bold text-zinc-500 transition-all">
                     <Paperclip size={16} /> Attach file
                  </button>
                  {isLoading ? (
                    <button onClick={handleStop} className="p-3 bg-red-500/20 hover:bg-red-500/40 rounded-xl text-red-500 transition-all">
                       <div className="w-3 h-3 bg-current rounded-sm shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                    </button>
                  ) : (
                    <button 
                      onClick={handleSubmit} disabled={!feature.trim() || user?.isBlocked}
                      className="p-3 bg-cyan-glow hover:scale-110 active:scale-95 text-black rounded-xl shadow-[0_0_20px_rgba(0,243,255,0.4)] transition-all disabled:opacity-30 disabled:grayscale disabled:scale-100"
                    >
                       <Send size={20} />
                    </button>
                  )}
                </div>
             </div>
          </div>
        </div>
      </main>

      {/* Security Config Drawer / Modal */}
      <AnimatePresence>
        {showConfig && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-2xl px-6">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-xl glass-card bg-zinc-950 p-10 overflow-hidden relative">
                <button onClick={() => setShowConfig(false)} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
                <div className="flex items-center gap-4 mb-10">
                   <div className="p-3 bg-cyan-glow/10 rounded-2xl"><Settings className="text-cyan-glow" /></div>
                   <h2 className="text-2xl font-black tracking-tight">Environment Controls</h2>
                </div>

                <div className="space-y-8">
                   <div className="space-y-3">
                        <label className="text-xs font-black uppercase tracking-widest text-zinc-300">Jurisdiction (Data Privacy Laws)</label>
                        <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-cyan-glow text-zinc-200">
                          <option value="Australia">Australia (Privacy Act 1988)</option>
                          <option value="Canada">Canada (PIPEDA)</option>
                          <option value="EU">EU (GDPR)</option>
                          <option value="India">India (DPDP Act 2023)</option>
                          <option value="Singapore">Singapore (PDPA)</option>
                          <option value="Sri Lanka">Sri Lanka (PDPA 2022)</option>
                          <option value="UK">UK (Data Protection Act)</option>
                          <option value="USA">USA (CCPA/Various)</option>
                        </select>
                     </div>
                     <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <label className="text-xs font-black uppercase tracking-widest text-zinc-300">Project Type</label>
                          <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-cyan-glow text-zinc-200">
                            <option value="API">API Project</option>
                            <option value="Desktop">Desktop Project</option>
                            <option value="Mobile">Mobile Project</option>
                            <option value="Web">Web Project</option>
                          </select>
                        </div>
                        <div className="space-y-3">
                          <label className="text-xs font-black uppercase tracking-widest text-zinc-300">Tech Stack</label>
                          <select value={techStack} onChange={(e) => setTechStack(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-cyan-glow text-zinc-200">
                            <option value="Angular">Angular</option>
                            <option value="Django">Django</option>
                            <option value="Go">Go (Golang)</option>
                            <option value="Java">Java</option>
                            <option value="Next.js">Next.js</option>
                            <option value="Node.js">Node.js</option>
                            <option value="Python/FastAPI">Python/FastAPI</option>
                            <option value="React">React</option>
                            <option value="Ruby on Rails">Ruby on Rails</option>
                            <option value="Spring Boot">Spring Boot</option>
                            <option value="Vue.js">Vue.js</option>
                            <option value="Laravel">Laravel</option>
                          </select>
                        </div>
                   </div>
                </div>
                <button onClick={() => setShowConfig(false)} className="w-full mt-12 py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold transition-all uppercase tracking-widest text-sm">Save Security Context</button>
              </motion.div>
           </div>
        )}
      </AnimatePresence>

      {/* Floating Chat History Button (Optional since sidebar has a "Messages" icon, but adding for UX) */}
      <aside className="fixed right-8 bottom-32 flex flex-col gap-3 group">
         <div className="max-h-[300px] w-64 overflow-y-auto invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0 glass-card bg-zinc-950/80 p-4 mb-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-4 px-2">Recent Blueprint Sessions</h3>
            {chats.map(chat => (
              <div key={chat.id} onClick={() => handleSelectChat(chat.id)} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${activeChatId === chat.id ? 'bg-cyan-glow/10 text-cyan-glow border border-cyan-glow/20' : 'hover:bg-white/5 text-zinc-300'}`}>
                <MessageSquare size={14} className="flex-shrink-0" />
                <span className="text-sm font-bold truncate flex-1">{chat.title}</span>
                <button onClick={(e) => handleDeleteChat(e, chat.id)} className="p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-md transition-colors"><Trash2 size={12} /></button>
              </div>
            ))}
         </div>
         <button className="w-14 h-14 glass-card bg-zinc-950 flex items-center justify-center shadow-xl hover:border-cyan-glow transition-all">
            <Activity className="text-cyan-glow" />
         </button>
      </aside>

    </div>
  );
}

export default App;
