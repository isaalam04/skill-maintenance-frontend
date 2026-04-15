import React from 'react';

// colour coded badge showing the skill type
// each type has its own colour to make them visually distinct
function SkillTypeBadge({ type }) {
    const config = {
        LANGUAGE: {
            label: 'Language',
            colour: 'bg-purple-950 text-purple-400 border-purple-800',
            icon: '🗣',
        },
        TECHNICAL: {
            label: 'Technical',
            colour: 'bg-blue-950 text-blue-400 border-blue-800',
            icon: '💻',
        },
        THEORETICAL: {
            label: 'Theoretical',
            colour: 'bg-yellow-950 text-yellow-400 border-yellow-800',
            icon: '📚',
        },
        PHYSICAL: {
            label: 'Physical',
            colour: 'bg-green-950 text-green-400 border-green-800',
            icon: '💪',
        },
    };

    const { label, colour, icon } = config[type] || {
        label: type,
        colour: 'bg-gray-800 text-gray-400 border-gray-700',
        icon: '🔹',
    };

    return (
        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${colour}`}>
      {icon} {label}
    </span>
    );
}

export default SkillTypeBadge;