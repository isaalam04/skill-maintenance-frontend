import React from 'react';

function HealthRing({ health, size = 80, colour }) {
    const radius = (size - 8) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = circumference - (health / 100) * circumference;

    const ringColour = colour || (
        health >= 70 ? '#7a9a5a' :
            health >= 50 ? '#b87840' : '#9a4030'
    );

    return (
        <div style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#d8d0c0" strokeWidth={5} />
                <circle
                    cx={size / 2} cy={size / 2} r={radius}
                    fill="none" stroke={ringColour} strokeWidth={5}
                    strokeDasharray={circumference} strokeDashoffset={progress}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                />
            </svg>
            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span style={{ fontSize: size < 70 ? '11px' : '13px', fontWeight: 500, color: '#3a3020', fontFamily: "'Inter', sans-serif" }}>
          {Math.round(health)}%
        </span>
            </div>
        </div>
    );
}

export default HealthRing;