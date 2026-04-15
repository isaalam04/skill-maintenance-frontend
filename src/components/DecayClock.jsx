import React, { useState, useEffect } from 'react';

function DecayClock({ daysUntilForgettingZone }) {
    const [timeLeft, setTimeLeft] = useState('');
    const isUrgent = daysUntilForgettingZone <= 2;
    const isZone = daysUntilForgettingZone <= 0;

    useEffect(() => {
        const targetTime = Date.now() + daysUntilForgettingZone * 24 * 60 * 60 * 1000;

        const updateClock = () => {
            const diff = targetTime - Date.now();
            if (diff <= 0) {
                setTimeLeft('In the forgetting zone now');
                return;
            }
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            if (days > 0) setTimeLeft(`${days}d ${hours}h until forgetting zone`);
            else if (hours > 0) setTimeLeft(`${hours}h ${minutes}m until forgetting zone`);
            else setTimeLeft(`${minutes}m until forgetting zone`);
        };

        updateClock();
        const interval = setInterval(updateClock, 60000);
        return () => clearInterval(interval);
    }, [daysUntilForgettingZone]);

    return (
        <span style={{
            fontSize: '11px',
            fontFamily: "'Lora', serif",
            fontStyle: 'italic',
            color: isZone ? '#9a4030' : isUrgent ? '#b87840' : '#b0a898',
        }}>
      {timeLeft}
    </span>
    );
}

export default DecayClock;