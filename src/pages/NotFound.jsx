import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
    return (
        <div style={{ minHeight: '100vh', background: '#f2ede4', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
            <p style={{ fontFamily: "'Lora', serif", fontSize: '80px', fontWeight: 400, color: '#d8d0c0', marginBottom: '16px', lineHeight: 1 }}>404</p>
            <p style={{ fontFamily: "'Lora', serif", fontSize: '20px', color: '#3a3020', marginBottom: '8px' }}>Page not found</p>
            <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '32px', fontWeight: 300, textAlign: 'center' }}>
                This page has decayed into nothing — just like an unpractised skill.
            </p>
            <Link to="/"
                  style={{ background: '#3a3020', color: '#f2ede4', padding: '11px 24px', borderRadius: '8px', fontSize: '13px', textDecoration: 'none', fontFamily: "'Inter', sans-serif" }}>
                Back to Dashboard
            </Link>
        </div>
    );
}

export default NotFound;