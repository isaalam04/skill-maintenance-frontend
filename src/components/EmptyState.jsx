import React from 'react';

// empty state illustrations for different pages
// shows a friendly message and SVG illustration when there's no data

// brain illustration for no skills
const BrainIllustration = () => (
    <svg viewBox="0 0 120 120" className="w-32 h-32 mx-auto mb-4 opacity-40">
        <circle cx="60" cy="60" r="40" fill="none" stroke="#14b8a6" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx="60" cy="60" r="25" fill="none" stroke="#14b8a6" strokeWidth="1.5" />
        <path d="M45 55 Q60 45 75 55 Q60 65 45 55" fill="#14b8a6" opacity="0.3" />
        <circle cx="60" cy="60" r="5" fill="#14b8a6" opacity="0.5" />
        <line x1="60" y1="35" x2="60" y2="25" stroke="#14b8a6" strokeWidth="1.5" opacity="0.5" />
        <line x1="60" y1="85" x2="60" y2="95" stroke="#14b8a6" strokeWidth="1.5" opacity="0.5" />
        <line x1="35" y1="60" x2="25" y2="60" stroke="#14b8a6" strokeWidth="1.5" opacity="0.5" />
        <line x1="85" y1="60" x2="95" y2="60" stroke="#14b8a6" strokeWidth="1.5" opacity="0.5" />
    </svg>
);

// grave illustration for empty cemetery
const GraveIllustration = () => (
    <svg viewBox="0 0 120 120" className="w-32 h-32 mx-auto mb-4 opacity-40">
        <rect x="40" y="50" width="40" height="50" rx="20" ry="5" fill="none" stroke="#6b7280" strokeWidth="2" />
        <rect x="40" y="50" width="40" height="20" rx="20" fill="none" stroke="#6b7280" strokeWidth="2" />
        <line x1="60" y1="62" x2="60" y2="75" stroke="#6b7280" strokeWidth="1.5" />
        <line x1="53" y1="68" x2="67" y2="68" stroke="#6b7280" strokeWidth="1.5" />
        <line x1="30" y1="100" x2="90" y2="100" stroke="#6b7280" strokeWidth="2" />
        <path d="M20 110 Q60 105 100 110" fill="none" stroke="#4b5563" strokeWidth="1.5" />
    </svg>
);

// chart illustration for no analytics
const ChartIllustration = () => (
    <svg viewBox="0 0 120 120" className="w-32 h-32 mx-auto mb-4 opacity-40">
        <line x1="20" y1="20" x2="20" y2="100" stroke="#6b7280" strokeWidth="2" />
        <line x1="20" y1="100" x2="100" y2="100" stroke="#6b7280" strokeWidth="2" />
        <rect x="30" y="70" width="15" height="30" fill="#14b8a6" opacity="0.3" rx="2" />
        <rect x="52" y="50" width="15" height="50" fill="#14b8a6" opacity="0.3" rx="2" />
        <rect x="74" y="30" width="15" height="70" fill="#14b8a6" opacity="0.3" rx="2" />
        <path d="M37 70 L59 50 L81 30" fill="none" stroke="#14b8a6" strokeWidth="1.5" strokeDasharray="3 2" />
    </svg>
);

// map of which illustration to use for each type
const illustrations = {
    skills: BrainIllustration,
    cemetery: GraveIllustration,
    analytics: ChartIllustration,
};

function EmptyState({ type = 'skills', title, message, action, onAction }) {
    const Illustration = illustrations[type] || BrainIllustration;

    return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
            <Illustration />
            <p className="text-white text-lg font-medium mb-1">{title}</p>
            <p className="text-gray-500 text-sm max-w-xs">{message}</p>
            {action && onAction && (
                <button
                    onClick={onAction}
                    className="mt-6 bg-teal-600 hover:bg-teal-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition"
                >
                    {action}
                </button>
            )}
        </div>
    );
}

export default EmptyState;