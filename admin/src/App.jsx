import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Activity, MessageSquare, ShieldCheck, LogOut, Clock, 
  User as UserIcon, MoreVertical, Shield, ChevronDown, 
  Eye, EyeOff, AlertTriangle, Database
} from 'lucide-react';
import './index.css';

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
    className={`relative group px-6 py-4 flex items-center gap-4 transition-all duration-300 w-full ${active ? 'text-cyan-glow bg-cyan-glow/5' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
  >
    <Icon size={20} />
    <span className="text-sm font-bold tracking-wide">{label}</span>
    {active && <motion.div layoutId="sidebar-active" className="absolute left-0 w-1 h-8 rounded-r-full bg-cyan-glow shadow-[0_0_10px_rgba(0,243,255,0.8)]" />}
  </button>
);

function App() {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('devsec_admin_user')));
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [stats, setStats] = useState({ totalUsers: 0, totalChats: 0, recentChats: [] });
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [view, setView] = useState('overview'); // 'overview' | 'users'
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post('http://127.0.0.1:5000/api/auth/admin/login', formData);
            if (data.role === 'admin') {
                setUser(data);
                localStorage.setItem('devsec_admin_user', JSON.stringify(data));
                localStorage.setItem('devsec_admin_token', data.token);
            } else {
                alert('Access Denied: Not an admin.');
            }
        } catch (error) {
            alert('Login failed: ' + (error.response?.data?.message || 'Unauthorized'));
        }
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('devsec_admin_user');
        localStorage.removeItem('devsec_admin_token');
    };

    const fetchAdminData = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const token = localStorage.getItem('devsec_admin_token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const { data } = await axios.get('http://127.0.0.1:5000/api/admin/activity', config);
            const { data: userData } = await axios.get('http://127.0.0.1:5000/api/admin/users', config);
            setStats(data);
            setUsers(userData);
        } catch (error) {
            console.error('Error fetching admin data:', error);
            if (error.response?.status === 401) handleLogout();
        } finally {
            setIsLoading(false);
        }
    };

    const handleUnblock = async (id) => {
        if (!window.confirm('Lift suspension for this operative?')) return;
        try {
            const token = localStorage.getItem('devsec_admin_token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.post(`http://127.0.0.1:5000/api/admin/users/${id}/unblock`, {}, config);
            fetchAdminData();
        } catch (error) {
            alert('Protocol override failed: ' + (error.response?.data?.message || error.message));
        }
    };

    useEffect(() => {
        if (user) fetchAdminData();
    }, [user]);

    if (!user) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-app-bg text-white px-6">
                <Orb />
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="auth-card relative z-10 w-full max-w-md">
                   <header className="mb-10 text-center">
                      <div className="inline-flex p-5 mb-6 rounded-2xl bg-cyan-glow/10 shadow-[0_0_30px_rgba(0,243,255,0.2)]">
                        <ShieldCheck size={48} className="text-cyan-glow" />
                      </div>
                      <h1 className="text-3xl font-black tracking-tight text-white mb-3">Admin Control</h1>
                      <p className="text-zinc-400 font-medium">Secure terminal for authorized personnel only.</p>
                   </header>
                   <form className="space-y-6" onSubmit={handleLogin}>
                      <div className="space-y-2">
                         <label className="text-xs font-black text-zinc-500 uppercase tracking-widest px-1">Admin Identity</label>
                         <input type="email" placeholder="admin@devsec.ai" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-cyan-glow transition-all text-white placeholder:text-zinc-700" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                         <label className="text-xs font-black text-zinc-500 uppercase tracking-widest px-1">Secure Protocol Key</label>
                         <div className="relative">
                            <input type={showPassword ? "text" : "password"} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-cyan-glow transition-all text-white" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400 transition-colors">
                               {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                         </div>
                      </div>
                      <button type="submit" className="w-full py-4 bg-cyan-glow text-black font-black rounded-xl uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,243,255,0.4)] mt-4">
                         Access Master Dashboard
                      </button>
                   </form>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="flex h-screen w-screen bg-app-bg text-zinc-100 overflow-hidden relative">
            <Orb />
            
            {/* Sidebar Navigation */}
            <aside className="w-80 border-r border-white/5 bg-black/40 backdrop-blur-3xl flex flex-col pt-10 z-20 overflow-y-auto">
                <div className="flex items-center gap-4 px-8 mb-12">
                   <div className="p-2.5 bg-cyan-glow/10 rounded-xl">
                      <Shield size={28} className="text-cyan-glow" />
                   </div>
                   <div>
                      <h1 className="text-2xl font-black tracking-tighter text-white">DevSec</h1>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-glow">
                         <div className="w-1.5 h-1.5 rounded-full bg-cyan-glow animate-pulse" />
                         Secure Authority
                      </div>
                   </div>
                </div>

                <nav className="flex-1 space-y-1">
                    <SidebarItem icon={Activity} active={view === 'overview'} onClick={() => setView('overview')} label="Ecosystem Pulse" />
                    <SidebarItem icon={Users} active={view === 'users'} onClick={() => setView('users')} label="Identity Directory" />
                </nav>

                <div className="p-8 border-t border-white/5 mt-auto">
                   <div className="p-5 glass-card mb-6">
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Active Operator</span>
                        <div className="flex items-center gap-3 mt-4">
                            <div className="w-10 h-10 rounded-full bg-cyan-glow/20 flex items-center justify-center text-xs font-black text-cyan-glow border border-cyan-glow/30">
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <strong className="text-white text-sm block">{user.username}</strong>
                                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest italic">Level 9 Admin</span>
                            </div>
                        </div>
                   </div>
                   <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-black uppercase tracking-widest rounded-xl transition-all border border-red-500/20 group">
                        <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" /> Deactivate Session
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 h-full overflow-y-auto z-10 p-12">
                <AnimatePresence mode="wait">
                    {view === 'overview' ? (
                        <motion.div key="overview" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="max-w-7xl mx-auto space-y-12">
                            <header>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="h-10 w-1.5 bg-cyan-glow rounded-full shadow-[0_0_15px_rgba(0,243,255,1)]" />
                                    <h2 className="text-4xl font-black tracking-tight text-white uppercase">Security Ecosystem</h2>
                                </div>
                                <p className="text-zinc-400 text-lg max-w-3xl font-medium">Real-time monitoring of RAG-augmented prompt synthesis across the shared global protocol.</p>
                            </header>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="glass-card p-8 flex items-center gap-6 group hover:-translate-y-1">
                                    <div className="w-16 h-16 rounded-2xl bg-cyan-glow/10 flex items-center justify-center text-cyan-glow shadow-[0_0_20px_rgba(0,243,255,0.1)] group-hover:bg-cyan-glow group-hover:text-black transition-all">
                                        <Users size={32} />
                                    </div>
                                    <div>
                                        <span className="text-xs font-black uppercase tracking-widest text-zinc-500">Verified Agents</span>
                                        <div className="text-4xl font-black text-white mt-1 tabular-nums transition-all group-hover:text-cyan-glow">{stats.totalUsers}</div>
                                    </div>
                                </div>
                                <div className="glass-card p-8 flex items-center gap-6 group hover:-translate-y-1">
                                    <div className="w-16 h-16 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.1)] group-hover:bg-purple-500 group-hover:text-black transition-all">
                                        <MessageSquare size={32} />
                                    </div>
                                    <div>
                                        <span className="text-xs font-black uppercase tracking-widest text-zinc-500">Secure Transmissions</span>
                                        <div className="text-4xl font-black text-white mt-1 tabular-nums transition-all group-hover:text-purple-400">{stats.totalChats}</div>
                                    </div>
                                </div>
                                <div className="glass-card p-8 flex items-center gap-6 group hover:-translate-y-1">
                                    <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400 shadow-[0_0_20px_rgba(34,197,94,0.1)] group-hover:bg-green-500 group-hover:text-black transition-all">
                                        <ShieldCheck size={32} />
                                    </div>
                                    <div>
                                        <span className="text-xs font-black uppercase tracking-widest text-zinc-500">Compliance Shield</span>
                                        <div className="text-2xl font-black text-green-400 mt-1 uppercase tracking-widest group-hover:scale-110 transition-transform origin-left">Active</div>
                                    </div>
                                </div>
                            </div>

                            <section className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-black tracking-tight text-white uppercase flex items-center gap-3">
                                        <Activity size={24} className="text-cyan-glow" /> Latest Global Streams
                                    </h3>
                                    <button onClick={fetchAdminData} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all border border-white/5">Refresh Pulse</button>
                                </div>
                                <div className="rounded-3xl border border-white/5 bg-white/[0.02] overflow-hidden backdrop-blur-3xl shadow-2xl">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-white/5 bg-white/5">
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Operative</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Environment</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Timestamp</th>
                                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {stats.recentChats.map((chat) => (
                                                <tr key={chat._id} className="hover:bg-white/5 transition-colors group cursor-default">
                                                    <td className="px-8 py-6">
                                                      <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center font-black text-cyan-glow border border-white/10 group-hover:border-cyan-glow/50 transition-all">{chat.user?.username?.charAt(0).toUpperCase()}</div>
                                                        <span className="font-bold text-white group-hover:text-cyan-glow transition-all">{chat.user?.username || 'Unknown'}</span>
                                                      </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <span className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-[10px] font-black uppercase tracking-widest text-zinc-400 group-hover:text-zinc-200">
                                                            {chat.projectConfig?.projectType || 'Standard'}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6 text-xs font-bold text-zinc-500 group-hover:text-zinc-300">{new Date(chat.createdAt).toLocaleString()}</td>
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                                            <span className="text-[10px] font-black text-green-500 tracking-widest uppercase">Verified</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        </motion.div>
                    ) : (
                        <motion.div key="users" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="max-w-7xl mx-auto space-y-16 pb-20">
                            <header>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="h-10 w-1.5 bg-cyan-glow rounded-full shadow-[0_0_15px_rgba(0,243,255,1)]" />
                                    <h2 className="text-4xl font-black tracking-tight text-white uppercase">Identity Directory</h2>
                                </div>
                                <p className="text-zinc-400 text-lg max-w-3xl font-medium">Comprehensive audit of authorized personnel and their respective clearance levels across system nodes.</p>
                            </header>

                            <div className="space-y-16">
                                {/* ADMINS */}
                                <section>
                                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-red-500 flex items-center gap-3 mb-8">
                                        <div className="w-2 h-2 bg-red-500 animate-pulse" /> Master Administrative Authorities
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {users.filter(u => u.role === 'admin').map(u => (
                                            <div key={u._id} className="glass-card p-10 border-t-4 border-t-red-500 group relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity"><Database size={100} /></div>
                                                <div className="flex items-start justify-between mb-8 relative z-10">
                                                    <div className="w-16 h-16 rounded-2xl bg-red-500 flex items-center justify-center text-3xl font-black text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]">{u.username.charAt(0).toUpperCase()}</div>
                                                    <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-[10px] font-black text-red-500 uppercase tracking-widest rounded-md">Master Override</span>
                                                </div>
                                                <div className="space-y-1 relative z-10">
                                                    <h4 className="text-2xl font-black text-white">{u.username}</h4>
                                                    <p className="text-zinc-500 font-bold text-sm tracking-wide">{u.email}</p>
                                                </div>
                                                <div className="mt-10 pt-8 border-t border-white/5 space-y-4 relative z-10">
                                                    <div className="flex items-center gap-3 text-zinc-500 text-xs font-medium">
                                                        <Clock size={14} className="text-red-500/50" /> <span>Last Secure Access:</span> <span className="text-zinc-300">{new Date(u.lastLogin || Date.now()).toLocaleDateString()}</span>
                                                    </div>
                                                    <button className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/5 transition-all text-zinc-400">Audit Admin Logs</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* THREATS */}
                                <section>
                                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-amber-500 flex items-center gap-3 mb-8">
                                        <div className="w-2 h-2 bg-amber-500 animate-pulse" /> Threat Intelligence & Breach Monitoring
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {users.filter(u => u.role !== 'admin' && (u.warnings > 0 || u.isBlocked)).length === 0 ? (
                                            <div className="col-span-full py-20 glass-card flex flex-col items-center justify-center gap-4 text-zinc-500 border-dashed">
                                                <ShieldCheck size={48} className="opacity-20" />
                                                <p className="font-black uppercase tracking-widest text-sm">No Active Threats Detected in Perimeter</p>
                                            </div>
                                        ) : users.filter(u => u.role !== 'admin' && (u.warnings > 0 || u.isBlocked)).map(u => (
                                            <div key={u._id} className={`glass-card p-10 border-t-4 group transition-all ${u.isBlocked ? 'border-t-red-600' : 'border-t-amber-500'}`}>
                                                <div className="flex items-start justify-between mb-8">
                                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-black text-white shadow-xl ${u.isBlocked ? 'bg-red-600 shadow-red-600/20' : 'bg-amber-500 shadow-amber-500/20'}`}>{u.username.charAt(0).toUpperCase()}</div>
                                                    <span className={`px-3 py-1 border text-[10px] font-black uppercase tracking-widest rounded-md ${u.isBlocked ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-amber-500/10 border-amber-500/30 text-amber-500'}`}>
                                                        {u.isBlocked ? 'ACCESS REVOKED' : `THREAT DETECTED: ${u.warnings}/3`}
                                                    </span>
                                                </div>
                                                <div className="space-y-1">
                                                    <h4 className="text-2xl font-black text-white">{u.username}</h4>
                                                    <p className="text-zinc-500 font-bold text-sm tracking-wide">{u.email}</p>
                                                </div>
                                                <div className="mt-10 pt-8 border-t border-white/5 space-y-4">
                                                    <div className={`flex items-center gap-3 text-xs font-black uppercase tracking-widest ${u.isBlocked ? 'text-red-600' : 'text-amber-500'}`}>
                                                       <AlertTriangle size={14} /> <span>{u.isBlocked ? `Suspended Node` : `Monitored Operative`}</span> 
                                                    </div>
                                                    {u.isBlocked && (
                                                        <button 
                                                            className="w-full py-4 bg-green-500 text-black font-black uppercase tracking-widest rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]" 
                                                            onClick={() => handleUnblock(u._id)}
                                                        >
                                                            Restore Access Protocol
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* STANDARD PERSONNEL */}
                                <section>
                                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-500 flex items-center gap-3 mb-8">
                                        Standard Operations Personnel
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                        {users.filter(u => u.role !== 'admin' && !u.isBlocked && (u.warnings || 0) === 0).map(u => (
                                            <div key={u._id} className="glass-card p-8 group hover:border-cyan-glow/50 transition-all">
                                                <div className="flex items-center gap-4 mb-6">
                                                    <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-xl font-black text-zinc-400 border border-white/5 group-hover:text-cyan-glow transition-all">{u.username.charAt(0).toUpperCase()}</div>
                                                    <div className="overflow-hidden">
                                                        <h4 className="font-bold text-white truncate">{u.username}</h4>
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">{u.role}</span>
                                                    </div>
                                                </div>
                                                <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                                                    <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-bold">
                                                        <Clock size={12} /> {new Date(u.lastLogin || Date.now()).toLocaleDateString()}
                                                    </div>
                                                    <button className="p-2 hover:bg-white/5 rounded-lg text-zinc-600 hover:text-cyan-glow transition-all"><MoreVertical size={16} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}

export default App;
