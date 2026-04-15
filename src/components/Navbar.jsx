import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getCemetery } from '../services/api';
import ConfirmModal from './ConfirmModal';

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [cemeteryCount, setCemeteryCount] = useState(0);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            getCemetery()
                .then(res => setCemeteryCount(res.data.length))
                .catch(() => {});
        }
    }, [location.pathname]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('displayName');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const navLinks = [
        { path: '/', label: 'Dashboard' },
        { path: '/analytics', label: 'Analytics' },
        { path: '/settings', label: 'Settings' },
        { path: '/profile', label: 'Profile' },
        { path: '/cemetery', label: 'Cemetery', badge: cemeteryCount },
    ];

    return (
        <>
            {showLogoutConfirm && (
                <ConfirmModal
                    title="Log out?"
                    message="You'll need to sign back in to access your skills."
                    confirmLabel="Log out"
                    confirmColour="#3a3020"
                    onConfirm={handleLogout}
                    onCancel={() => setShowLogoutConfirm(false)}
                />
            )}

            <nav style={{
                background: '#ece6da',
                borderBottom: '1px solid #d8d0c0',
                padding: '0 40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: '60px',
                position: 'sticky',
                top: 0,
                zIndex: 40,
                transition: 'box-shadow 0.2s ease',
                boxShadow: scrolled ? '0 2px 16px rgba(58,48,32,0.07)' : 'none',
            }}>

                <Link to="/" style={{
                    fontFamily: "'Lora', serif",
                    fontSize: '15px',
                    fontWeight: 400,
                    color: '#3a3020',
                    textDecoration: 'none',
                    letterSpacing: '0.02em',
                    flexShrink: 0,
                }}>
                    Skill Maintenance Platform
                </Link>

                <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                    {navLinks.map(({ path, label, badge }) => (
                        <div key={path} style={{ position: 'relative' }}>
                            <Link
                                to={path}
                                style={{
                                    fontSize: '12px',
                                    color: isActive(path) ? '#3a3020' : '#8a7d6a',
                                    padding: '5px 12px',
                                    borderRadius: '6px',
                                    textDecoration: isActive(path) ? 'underline' : 'none',
                                    textUnderlineOffset: '3px',
                                    fontWeight: isActive(path) ? 400 : 300,
                                    background: isActive(path) ? '#e0d8c8' : 'transparent',
                                    display: 'block',
                                    transition: 'all 0.15s ease',
                                    letterSpacing: '0.01em',
                                }}
                            >
                                {label}
                            </Link>
                            {badge > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '1px',
                                    right: '5px',
                                    background: '#9a4030',
                                    color: '#f2ede4',
                                    fontSize: '9px',
                                    width: '14px',
                                    height: '14px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 500,
                                }}>
                  {badge > 9 ? '9+' : badge}
                </span>
                            )}
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => setShowLogoutConfirm(true)}
                    style={{
                        fontSize: '12px',
                        background: 'transparent',
                        color: '#8a7d6a',
                        border: '1px solid #d8d0c0',
                        borderRadius: '7px',
                        padding: '6px 16px',
                        cursor: 'pointer',
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 300,
                        flexShrink: 0,
                        letterSpacing: '0.01em',
                    }}
                >
                    Log out
                </button>
            </nav>
        </>
    );
}

export default Navbar;