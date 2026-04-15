import React from 'react';

function LoadingSpinner({ message = 'Loading...' }) {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            gap: '20px',
        }}>
            {/* animated ring */}
            <div style={{ position: 'relative', width: '48px', height: '48px' }}>
                <svg viewBox="0 0 48 48" width="48" height="48">
                    <circle
                        cx="24" cy="24" r="20"
                        fill="none"
                        stroke="#d8d0c0"
                        strokeWidth="3"
                    />
                    <circle
                        cx="24" cy="24" r="20"
                        fill="none"
                        stroke="#3a3020"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray="30 96"
                        style={{ animation: 'spin 1s linear infinite', transformOrigin: 'center' }}
                    />
                </svg>
            </div>

            <p style={{
                fontSize: '13px',
                color: '#8a7d6a',
                fontWeight: 300,
                fontFamily: "'Inter', sans-serif",
                animation: 'fadeInOut 2s ease infinite',
            }}>
                {message}
            </p>

            <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeInOut {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes shimmer {
          0% { opacity: 0.4; }
          50% { opacity: 0.8; }
          100% { opacity: 0.4; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
        </div>
    );
}

export default LoadingSpinner;