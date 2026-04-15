import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';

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

function Register() {
    const navigate = useNavigate();
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await register({ displayName, email, password });
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('displayName', response.data.displayName);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'registration failed. please try again.');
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
                    <p style={{ fontSize: '13px', color: '#8a7d6a', fontWeight: 300 }}>Create your account</p>
                </div>

                <div style={{ background: '#ece6da', border: '1px solid #d8d0c0', borderRadius: '16px', padding: '32px' }}>

                    {error && (
                        <div style={{ background: '#f0d0c8', border: '1px solid #d8a090', color: '#7a3020', padding: '12px 14px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} autoComplete="off">
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Display Name</label>
                            <input
                                type="text"
                                value={displayName}
                                onChange={e => setDisplayName(e.target.value)}
                                style={inputStyle}
                                placeholder="Your name"
                                required
                                autoComplete="off"
                            />
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                style={inputStyle}
                                placeholder="you@example.com"
                                required
                                autoComplete="off"
                            />
                        </div>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                style={inputStyle}
                                placeholder="at least 8 characters"
                                required
                                minLength={8}
                                autoComplete="new-password"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{ width: '100%', background: '#3a3020', color: '#f2ede4', border: 'none', borderRadius: '8px', padding: '12px 0', fontSize: '14px', cursor: 'pointer', fontFamily: "'Inter', sans-serif", opacity: loading ? 0.7 : 1 }}
                        >
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', fontSize: '13px', color: '#8a7d6a', marginTop: '20px' }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: '#3a3020', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;