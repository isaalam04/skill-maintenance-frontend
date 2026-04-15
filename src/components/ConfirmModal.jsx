import React from 'react';

function ConfirmModal({
                          title = 'Are you sure?',
                          message,
                          confirmLabel = 'Confirm',
                          cancelLabel = 'Cancel',
                          confirmColour = '#9a4030',
                          onConfirm,
                          onCancel,
                      }) {
    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(58,48,32,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 200,
            padding: '16px',
        }}>
            <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.96) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
            <div style={{
                background: '#f2ede4',
                border: '1px solid #d8d0c0',
                borderRadius: '18px',
                padding: '32px',
                width: '100%',
                maxWidth: '380px',
                animation: 'modalIn 0.18s ease',
            }}>
                <p style={{
                    fontFamily: "'Lora', serif",
                    fontSize: '20px',
                    fontWeight: 400,
                    color: '#3a3020',
                    marginBottom: '10px',
                }}>
                    {title}
                </p>
                <p style={{
                    fontSize: '13px',
                    color: '#8a7d6a',
                    fontWeight: 300,
                    lineHeight: 1.7,
                    marginBottom: '28px',
                }}>
                    {message}
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={onConfirm}
                        style={{
                            flex: 1,
                            background: confirmColour,
                            color: '#f2ede4',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '12px 0',
                            fontSize: '13px',
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 400,
                            transition: 'opacity 0.15s ease',
                        }}
                        onMouseEnter={e => e.target.style.opacity = '0.85'}
                        onMouseLeave={e => e.target.style.opacity = '1'}
                    >
                        {confirmLabel}
                    </button>
                    <button
                        onClick={onCancel}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            color: '#8a7d6a',
                            border: '1px solid #d8d0c0',
                            borderRadius: '10px',
                            padding: '12px 0',
                            fontSize: '13px',
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 300,
                            transition: 'background 0.15s ease',
                        }}
                        onMouseEnter={e => e.target.style.background = '#e0d8c8'}
                        onMouseLeave={e => e.target.style.background = 'transparent'}
                    >
                        {cancelLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;