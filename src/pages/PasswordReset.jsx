import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { requestPasswordReset, resetPassword } from '../services/api';
import { showSuccess, showError } from '../components/Toast';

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

function PasswordReset() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [token, setToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRequestReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await requestPasswordReset(email);
            showSuccess('reset token sent to your email!');
            setStep(2);
        } catch (err) {
            showError(err.response?.data?.error || 'no account found with this email');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await resetPassword(email, token, newPassword);
            showSuccess('password reset successfully!');
            navigate('/login');
        } catch (err) {
            showError(err.response?.data?.error || 'invalid or expired token');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: '#f2ede4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
        }}>
            <div style={{ width: '100%', maxWidth: '400px' }}>

                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h1 style={{
                        fontFamily: "'Lora', serif",
                        fontSize: '28px',
                        fontWeight: 400,
                        color: '#3a3020',
                        marginBottom: '8px',
                    }}>
                        Reset Password
                    </h1>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', fontWeight: 300 }}>
                        {step === 1
                            ? 'Enter your email and we will send you a reset token'
                            : 'Check your email for the reset token'}
                    </p>
                </div>

                <div style={{
                    background: '#ece6da',
                    border: '1px solid #d8d0c0',
                    borderRadius: '16px',
                    padding: '32px',
                }}>

                    {/* step indicator */}
                    <div style={{ display: 'flex', gap: '6px', marginBottom: '28px' }}>
                        {[1, 2].map(s => (
                            <div key={s} style={{
                                flex: 1,
                                height: '2px',
                                borderRadius: '1px',
                                background: step >= s ? '#3a3020' : '#d8d0c0',
                                transition: 'background 0.3s ease',
                            }} />
                        ))}
                    </div>

                    {step === 1 ? (
                        <form onSubmit={handleRequestReset}>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{
                                    display: 'block',
                                    fontSize: '12px',
                                    color: '#8a7d6a',
                                    marginBottom: '6px',
                                }}>
                                    Email address
                                </label>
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
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    width: '100%',
                                    background: '#3a3020',
                                    color: '#f2ede4',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '12px 0',
                                    fontSize: '14px',
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    opacity: loading ? 0.7 : 1,
                                }}
                            >
                                {loading ? 'Sending...' : 'Send Reset Token'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleResetPassword}>
                            <div style={{
                                background: '#f2ede4',
                                border: '1px solid #d8d0c0',
                                borderRadius: '10px',
                                padding: '14px',
                                marginBottom: '20px',
                                fontSize: '13px',
                                color: '#8a7d6a',
                                lineHeight: 1.6,
                            }}>
                                A reset token has been sent to{' '}
                                <span style={{ color: '#3a3020' }}>{email}</span>.
                                Check your inbox and paste the token below.
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{
                                    display: 'block',
                                    fontSize: '12px',
                                    color: '#8a7d6a',
                                    marginBottom: '6px',
                                }}>
                                    Reset Token
                                </label>
                                <input
                                    type="text"
                                    value={token}
                                    onChange={e => setToken(e.target.value.toUpperCase())}
                                    style={{ ...inputStyle, fontFamily: 'monospace', letterSpacing: '0.1em' }}
                                    placeholder="e.g. A1B2C3D4"
                                    required
                                    autoComplete="off"
                                />
                            </div>

                            <div style={{ marginBottom: '24px' }}>
                                <label style={{
                                    display: 'block',
                                    fontSize: '12px',
                                    color: '#8a7d6a',
                                    marginBottom: '6px',
                                }}>
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={e => setNewPassword(e.target.value)}
                                    style={inputStyle}
                                    placeholder="at least 8 characters"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    style={{
                                        flex: 1,
                                        background: '#3a3020',
                                        color: '#f2ede4',
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '12px 0',
                                        fontSize: '14px',
                                        cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                        opacity: loading ? 0.7 : 1,
                                    }}
                                >
                                    {loading ? 'Resetting...' : 'Reset Password'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    style={{
                                        flex: 1,
                                        background: 'transparent',
                                        color: '#8a7d6a',
                                        border: '1px solid #d8d0c0',
                                        borderRadius: '8px',
                                        padding: '12px 0',
                                        fontSize: '14px',
                                        cursor: 'pointer',
                                        fontFamily: "'Inter', sans-serif",
                                    }}
                                >
                                    Back
                                </button>
                            </div>
                        </form>
                    )}

                    <Link
                        to="/login"
                        style={{
                            display: 'block',
                            textAlign: 'center',
                            fontSize: '13px',
                            color: '#8a7d6a',
                            marginTop: '20px',
                            textDecoration: 'underline',
                            textUnderlineOffset: '2px',
                        }}
                    >
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default PasswordReset;