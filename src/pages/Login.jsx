import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/api';

const inputStyle = {
    width: '100%',
    background: '#ece6da',
    border: '1px solid #d8d0c0',
    borderRadius: '8px',
    padding: '12px 14px',
    fontSize: '14px',
    color: '#3a3020',
    outline: 'none',
    fontFamily: "'Inter', sans-serif",
};

function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await login({ email, password });
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('displayName', response.data.displayName);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'login failed. please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f2ede4', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div style={{ width: '100%', maxWidth: '400px' }}>

                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h1 style={{ fontFamily: "'Lora', serif", fontSize: '28px', fontWeight: 400, color: '#3a3020', marginBottom: '8px' }}>
                        Skill Maintenance Platform
                    </h1>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', fontWeight: 300 }}>
                        Don't lose what you worked hard to build
                    </p>
                </div>

                <div style={{ background: '#ece6da', border: '1px solid #d8d0c0', borderRadius: '16px', padding: '32px' }}>

                    {error && (
                        <div style={{ background: '#f0d0c8', border: '1px solid #d8a090', color: '#7a3020', padding: '12px 14px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                style={inputStyle}
                                placeholder="you@example.com"
                                required
                                autoComplete="email"
                            />
                        </div>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                style={inputStyle}
                                placeholder="••••••••"
                                required
                                autoComplete="current-password"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{ width: '100%', background: '#3a3020', color: '#f2ede4', border: 'none', borderRadius: '8px', padding: '12px 0', fontSize: '14px', cursor: 'pointer', fontFamily: "'Inter', sans-serif", opacity: loading ? 0.7 : 1 }}
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', fontSize: '13px', color: '#8a7d6a', marginTop: '20px' }}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{ color: '#3a3020', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Register</Link>
                    </p>

                    <p style={{ textAlign: 'center', fontSize: '12px', color: '#b0a898', marginTop: '12px' }}>
                        <Link to="/reset-password" style={{ color: '#8a7d6a', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Forgot password?</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;