import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { Toaster } from 'react-hot-toast';

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <Toaster
            position="bottom-right"
            toastOptions={{
                style: {
                    background: '#ece6da',
                    color: '#3a3020',
                    border: '1px solid #d8d0c0',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 400,
                    boxShadow: '0 4px 12px rgba(58,48,32,0.08)',
                },
                success: {
                    iconTheme: { primary: '#7a9a5a', secondary: '#ece6da' },
                },
                error: {
                    iconTheme: { primary: '#9a4030', secondary: '#ece6da' },
                },
            }}
        />
        <App />
    </React.StrictMode>
);