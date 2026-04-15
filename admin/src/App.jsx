import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Activity, MessageSquare, ShieldCheck, LogOut, Clock, User as UserIcon, MoreVertical, Shield } from 'lucide-react';
import './index.css';

function App() {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('devsec_admin_user')));
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [stats, setStats] = useState({ totalUsers: 0, totalChats: 0, recentChats: [] });
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [view, setView] = useState('overview'); // 'overview' | 'users'

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post('http://127.0.0.1:5000/api/auth/login', formData);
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

    useEffect(() => {
        if (user) fetchAdminData();
    }, [user]);

    if (!user) {
        return (
            <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
                <div className="auth-card FadeIn" style={{ width: '400px', padding: '40px', background: 'white', borderRadius: '20px', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}>
                    <header style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <div className="welcome-icon-wrap" style={{ display: 'inline-flex', padding: '16px', marginBottom: '20px' }}>
                            <Shield size={48} color="var(--accent-color)" />
                        </div>
                        <h1 style={{ fontSize: '1.8rem', color: '#1c1917' }}>Admin Control</h1>
                        <p style={{ color: '#78716c' }}>Secure terminal for authorized personnel only.</p>
                    </header>
                    <form className="auth-form" onSubmit={handleLogin}>
                        <div className="form-group">
                            <label>Admin Email</label>
                            <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
                        </div>
                        <div className="form-group">
                            <label>Secure Key</label>
                            <input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
                        </div>
                        <button type="submit" className="auth-submit" style={{ width: '100%', marginTop: '12px' }}>
                            Access Dashboard
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return <div className="admin-loading">Synthesizing Admin Data...</div>;
    }

    return (
        <div className="admin-portal-container">
            <aside className="admin-sidebar FadeIn">
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '10px 10px 30px', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '32px' }}>
                   <div style={{ padding: '10px', background: 'rgba(218, 119, 86, 0.2)', borderRadius: '12px' }}>
                      <ShieldCheck size={28} color="#DA7756" />
                   </div>
                   <div>
                      <h1 style={{ marginBottom: 0, fontSize: '1.25rem', color: '#F5F5F4', fontWeight: 600 }}>DevSec</h1>
                      <span style={{ fontSize: '0.7rem', color: '#78716C', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Secure Authority</span>
                   </div>
                </div>

                <nav className="admin-nav">
                    <button className={`admin-nav-item ${view === 'overview' ? 'active' : ''}`} onClick={() => setView('overview')}>
                        <Activity size={18} /> Ecosystem Pulse
                    </button>
                    <button className={`admin-nav-item ${view === 'users' ? 'active' : ''}`} onClick={() => setView('users')}>
                        <Users size={18} /> Identity Directory
                    </button>
                </nav>

                <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                   <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <span style={{ fontSize: '0.7rem', color: '#78716C', textTransform: 'uppercase' }}>Current Operator</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                            <div className="user-avatar-sm" style={{ background: '#DA7756', color: 'white', width: '32px', height: '32px' }}>{user.username.charAt(0).toUpperCase()}</div>
                            <strong style={{ color: '#F5F5F4', fontSize: '0.9rem' }}>{user.username}</strong>
                        </div>
                   </div>
                   <button className="admin-nav-item logout-btn" onClick={handleLogout} style={{ marginTop: '10px' }}>
                        <LogOut size={18} /> Deactivate Session
                    </button>
                </div>
            </aside>

            <main className="admin-main FadeIn">
                {view === 'overview' ? (
                    <div className="dashboard-content">
                        <header className="admin-header">
                            <h2>Security Ecosystem</h2>
                            <p>Real-time monitoring of RAG-augmented prompt synthesis across the global network.</p>
                        </header>

                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon-wrap" style={{ background: '#F5F3FF' }}><Users size={24} color="#6366f1" /></div>
                                <div className="stat-info">
                                    <span className="stat-label">Verified Agents</span>
                                    <span className="stat-value">{stats.totalUsers}</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon-wrap" style={{ background: '#ECFDF5' }}><MessageSquare size={24} color="#10b981" /></div>
                                <div className="stat-info">
                                    <span className="stat-label">Secure Transmissions</span>
                                    <span className="stat-value">{stats.totalChats}</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon-wrap" style={{ background: '#FFF7ED' }}><Shield size={24} color="#f97316" /></div>
                                <div className="stat-info">
                                    <span className="stat-label">Compliance Shield</span>
                                    <span className="stat-value">Active</span>
                                </div>
                            </div>
                        </div>

                        <section className="activity-section">
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.2rem', color: '#1C1917', fontWeight: 600 }}>
                                <Activity size={20} color="#DA7756" /> Latest Secure Streams
                            </h3>
                            <div className="activity-table-wrap">
                                <table className="activity-table">
                                    <thead>
                                        <tr>
                                            <th>CONSULTANT</th>
                                            <th>ENVIRONMENT</th>
                                            <th>TIME LOG</th>
                                            <th>STABILITY</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.recentChats.map((chat) => (
                                            <tr key={chat._id}>
                                                <td>
                                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div className="user-avatar-sm" style={{ background: '#F5F5F4', color: '#DA7756', fontWeight: 700 }}>{chat.user?.username?.charAt(0).toUpperCase()}</div>
                                                    <span style={{ fontWeight: 500 }}>{chat.user?.username}</span>
                                                  </div>
                                                </td>
                                                <td>
                                                    <span style={{ padding: '4px 10px', background: '#F5F5F4', borderRadius: '6px', fontSize: '0.8rem' }}>
                                                        {chat.projectConfig?.projectType || 'Standard'}
                                                    </span>
                                                </td>
                                                <td style={{ color: '#78716C' }}>{new Date(chat.createdAt).toLocaleString()}</td>
                                                <td><span className="status-badge active">VERIFIED</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                ) : (
                    <div className="directory-content">
                         <header className="admin-header">
                            <h2>Identity Directory</h2>
                            <p>Comprehensive audit of authorized personnel and their respective clearance levels.</p>
                        </header>

                        <div className="directory-sections" style={{ display: 'flex', flexDirection: 'column', gap: '50px' }}>
                            {/* ADMINS SECTION */}
                            <section>
                                <h3 style={{ fontSize: '1.1rem', color: '#B91C1C', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    <Shield size={18} /> Administrative Authorities
                                </h3>
                                <div className="user-list-grid">
                                    {users.filter(u => u.role === 'admin').map(u => (
                                        <div key={u._id} className="user-access-card FadeIn" style={{ borderTop: '4px solid #B91C1C' }}>
                                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
                                                <div className="user-avatar-lg" style={{ color: '#B91C1C' }}>{u.username.charAt(0).toUpperCase()}</div>
                                                <span className="role-badge admin">{u.role}</span>
                                            </div>
                                            <div className="user-card-meta">
                                                <h4>{u.username}</h4>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>{u.email}</span>
                                            </div>
                                            <div style={{ padding: '16px 0', borderTop: '1px solid #F5F5F4', marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#78716C', fontSize: '0.85rem' }}>
                                                   <Clock size={14} /> <span style={{ fontWeight: 500 }}>Privileged Access:</span> {new Date(u.lastLogin).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <button className="user-action-btn" style={{ borderColor: '#B91C1C', color: '#B91C1C' }}>
                                                <ShieldCheck size={16} /> Audit Admin Privileges
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* STANDARD USERS SECTION */}
                            <section>
                                <h3 style={{ fontSize: '1.1rem', color: '#44403C', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    <Users size={18} /> Standard Personnel
                                </h3>
                                <div className="user-list-grid">
                                    {users.filter(u => u.role !== 'admin').map(u => (
                                        <div key={u._id} className="user-access-card FadeIn">
                                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
                                                <div className="user-avatar-lg">{u.username.charAt(0).toUpperCase()}</div>
                                                <span className={`role-badge ${u.role}`}>{u.role}</span>
                                            </div>
                                            <div className="user-card-meta">
                                                <h4>{u.username}</h4>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>{u.email}</span>
                                            </div>
                                            <div style={{ padding: '16px 0', borderTop: '1px solid #F5F5F4', marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#78716C', fontSize: '0.85rem' }}>
                                                   <Clock size={14} /> <span style={{ fontWeight: 500 }}>Standard Access:</span> {new Date(u.lastLogin).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <button className="user-action-btn">
                                                <UserIcon size={16} /> Audit Profile
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
