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
        <div className="admin-portal-container FadeIn">
            <aside className="admin-sidebar sidebar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '32px' }}>
                   <div className="welcome-icon-wrap" style={{ padding: '8px', marginBottom: 0 }}>
                      <ShieldCheck size={28} color="var(--accent-color)" />
                   </div>
                   <h1 style={{ marginBottom: 0, fontSize: '1.2rem' }}>DevSec Admin</h1>
                </div>

                <nav className="admin-nav">
                    <button className={`admin-nav-item ${view === 'overview' ? 'active' : ''}`} onClick={() => setView('overview')}>
                        <Activity size={18} /> Dashboard Overview
                    </button>
                    <button className={`admin-nav-item ${view === 'users' ? 'active' : ''}`} onClick={() => setView('users')}>
                        <Users size={18} /> User Access
                    </button>
                </nav>

                <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                   <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', fontSize: '0.8rem', color: '#a8a29e' }}>
                        Logged in as:<br />
                        <strong style={{ color: 'white' }}>{user.username}</strong>
                   </div>
                   <button className="admin-nav-item logout-btn" onClick={handleLogout}>
                        <LogOut size={18} /> Exit Dashboard
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                {view === 'overview' ? (
                    <div className="dashboard-view">
                        <header className="admin-header">
                            <h2>Security Ecosystem Overview</h2>
                            <p>Global monitoring for all prompt generation activities.</p>
                        </header>

                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon-wrap"><Users size={24} color="#6366f1" /></div>
                                <div className="stat-info">
                                    <span className="stat-label">Total Personnel</span>
                                    <span className="stat-value">{stats.totalUsers}</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon-wrap"><MessageSquare size={24} color="#10b981" /></div>
                                <div className="stat-info">
                                    <span className="stat-label">Secure Prompts Built</span>
                                    <span className="stat-value">{stats.totalChats}</span>
                                </div>
                            </div>
                        </div>

                        <section className="activity-section">
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><Activity size={20} /> Latest Secure Streams</h3>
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
                                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div className="user-avatar-sm">{chat.user?.username?.charAt(0).toUpperCase()}</div>
                                                    {chat.user?.username}
                                                  </div>
                                                </td>
                                                <td>{chat.projectConfig?.projectType || 'Standard'}</td>
                                                <td>{new Date(chat.createdAt).toLocaleString()}</td>
                                                <td><span className="status-badge active">COMPLETED</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                ) : (
                    <div className="users-view">
                         <header className="admin-header">
                            <h2>Authorized Personnel Directory</h2>
                            <p>Audit user levels and verified security clearances.</p>
                        </header>

                        <div className="user-list-grid">
                            {users.map(u => (
                                <div key={u._id} className="user-access-card">
                                    <div className="user-card-header">
                                        <div className="user-avatar-lg">{u.username.charAt(0).toUpperCase()}</div>
                                        <div className="user-card-meta">
                                            <h4>{u.username}</h4>
                                            <span>{u.email}</span>
                                        </div>
                                        <span className={`role-badge ${u.role}`}>{u.role}</span>
                                    </div>
                                    <div className="user-card-activities">
                                        <div className="activity-row">
                                           <Clock size={14} /> Last Login: {new Date(u.lastLogin).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <button className="user-action-btn"><MoreVertical size={16} /> Audit Profile</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
