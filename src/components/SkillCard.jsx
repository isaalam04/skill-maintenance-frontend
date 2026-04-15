import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logPractice, deleteSkill } from '../services/api';
import { showSuccess, showError } from './Toast';
import DecayClock from './DecayClock';
import HealthRing from './HealthRing';
import ConfirmModal from './ConfirmModal';

const TYPE_COLOURS = {
    LANGUAGE: '#6a4fb0',
    TECHNICAL: '#2a6a8a',
    THEORETICAL: '#4a7a30',
    PHYSICAL: '#8a5a20',
};

function getStatusInfo(skill) {
    if (skill.inForgettingZone) return { text: 'Forgetting Zone', color: '#7a3020', bg: '#f0d0c8', border: '#d8a090' };
    if (skill.healthScore >= 70) return { text: 'Healthy', color: '#4a6a30', bg: '#e0ecd0', border: '#c0d8a0' };
    return { text: 'Declining', color: '#7a5020', bg: '#f0dfc0', border: '#d8b880' };
}

function getAccentColour(health) {
    if (health >= 70) return '#7a9a5a';
    if (health >= 50) return '#b87840';
    return '#9a4030';
}

function getAccentTextColour(accent) {
    if (accent === '#7a9a5a') return '#4a6a30';
    if (accent === '#b87840') return '#7a5020';
    return '#7a3020';
}

function SkillCard({ skill, onUpdate }) {
    const navigate = useNavigate();
    const [showLogModal, setShowLogModal] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [duration, setDuration] = useState(30);
    const [notes, setNotes] = useState('');
    const [logging, setLogging] = useState(false);
    const [displayedHealth, setDisplayedHealth] = useState(0);

    // animate health score counting up on load
    useEffect(() => {
        const target = skill.healthScore;
        const steps = 30;
        const increment = target / steps;
        let current = 0;
        let step = 0;
        const timer = setInterval(() => {
            step++;
            current = Math.min(current + increment, target);
            setDisplayedHealth(Math.round(current * 10) / 10);
            if (step >= steps) clearInterval(timer);
        }, 800 / steps);
        return () => clearInterval(timer);
    }, [skill.healthScore]);

    const handleLogPractice = async () => {
        setLogging(true);
        try {
            await logPractice(skill.id, duration, notes);
            showSuccess(`${skill.name} — ${duration} min logged!`);
            setShowLogModal(false);
            setNotes('');
            setDuration(30);
            onUpdate();
        } catch (err) {
            showError('failed to log practice');
        } finally {
            setLogging(false);
        }
    };

    const handleDelete = async () => {
        setShowConfirm(false);
        try {
            await deleteSkill(skill.id);
            showSuccess(`${skill.name} deleted`);
            onUpdate();
        } catch (err) {
            showError('failed to delete skill');
        }
    };

    const status = getStatusInfo(skill);
    const accent = getAccentColour(skill.healthScore);
    const accentText = getAccentTextColour(accent);
    const typeColour = TYPE_COLOURS[skill.skillType] || '#8a7d6a';
    const relearningDisplay = skill.estimatedRelearningDays < 1 ? '< 1d' : `~${skill.estimatedRelearningDays}d`;

    const inputStyle = {
        width: '100%',
        background: '#ece6da',
        border: '1px solid #d8d0c0',
        borderRadius: '8px',
        padding: '10px 14px',
        fontSize: '13px',
        color: '#3a3020',
        outline: 'none',
        fontFamily: "'Inter', sans-serif",
    };

    return (
        <>
            {/* delete confirmation modal */}
            {showConfirm && (
                <ConfirmModal
                    title="Delete skill?"
                    message={`Deleting "${skill.name}" will permanently remove it and all its history. This cannot be undone.`}
                    confirmLabel="Delete"
                    onConfirm={handleDelete}
                    onCancel={() => setShowConfirm(false)}
                />
            )}

            {/* skill card */}
            <div style={{
                background: '#ece6da',
                border: '1px solid #d8d0c0',
                borderRadius: '16px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
            }}>
                {/* top colour stripe — green / amber / red based on health */}
                <div style={{ height: '4px', background: accent, flexShrink: 0 }} />

                <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>

                    {/* skill name, type and status badge */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '16px',
                    }}>
                        <div>
                            <p style={{
                                fontFamily: "'Lora', serif",
                                fontSize: '18px',
                                fontWeight: 400,
                                color: '#3a3020',
                                marginBottom: '3px',
                            }}>
                                {skill.name}
                            </p>
                            <p style={{
                                fontSize: '10px',
                                color: typeColour,
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                fontWeight: 500,
                            }}>
                                {skill.skillType}{skill.proficiencyLevel ? ` · ${skill.proficiencyLevel}` : ''}
                            </p>
                        </div>
                        <span style={{
                            fontSize: '10px',
                            padding: '3px 9px',
                            borderRadius: '20px',
                            background: status.bg,
                            color: status.color,
                            border: `1px solid ${status.border}`,
                            flexShrink: 0,
                            marginLeft: '8px',
                        }}>
              {status.text}
            </span>
                    </div>

                    {/* health ring + decay stats */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        marginBottom: '12px',
                    }}>
                        <HealthRing health={displayedHealth} size={60} colour={accent} />
                        <div style={{ flex: 1 }}>
                            {[
                                {
                                    label: 'Forgetting in',
                                    value: skill.daysUntilForgettingZone <= 0 ? 'Now' : `${skill.daysUntilForgettingZone}d`,
                                    urgent: skill.daysUntilForgettingZone <= 7,
                                },
                                {
                                    label: 'Dead in',
                                    value: skill.daysUntilDead <= 0 ? 'Now' : `${skill.daysUntilDead}d`,
                                    urgent: false,
                                },
                                {
                                    label: 'Relearn',
                                    value: relearningDisplay,
                                    urgent: false,
                                },
                            ].map(({ label, value, urgent }) => (
                                <div key={label} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: '4px 0',
                                    borderBottom: '1px solid #d8d0c0',
                                    fontSize: '12px',
                                }}>
                                    <span style={{ color: '#8a7d6a' }}>{label}</span>
                                    <span style={{
                                        color: urgent ? accent : '#3a3020',
                                        fontWeight: urgent ? 500 : 400,
                                    }}>
                    {value}
                  </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* decay clock — italic serif, colour matches urgency */}
                    <div style={{ marginBottom: '14px' }}>
                        <DecayClock daysUntilForgettingZone={skill.daysUntilForgettingZone} skillName={skill.name} />
                    </div>

                    {/* tags */}
                    {skill.tags?.length > 0 && (
                        <div style={{
                            display: 'flex',
                            gap: '4px',
                            flexWrap: 'wrap',
                            marginBottom: '14px',
                        }}>
                            {skill.tags.map(tag => (
                                <span key={tag.id} style={{
                                    fontSize: '10px',
                                    background: '#e0d8c8',
                                    color: '#6a5d4a',
                                    padding: '2px 8px',
                                    borderRadius: '20px',
                                    border: '1px solid #d0c8b8',
                                }}>
                  {tag.name}
                </span>
                            ))}
                        </div>
                    )}

                    {/* action buttons */}
                    <div style={{ display: 'flex', gap: '6px', marginTop: 'auto' }}>
                        <button
                            onClick={() => setShowLogModal(true)}
                            style={{
                                flex: 1,
                                background: 'transparent',
                                border: `1px solid ${accent}`,
                                color: accentText,
                                fontSize: '12px',
                                padding: '9px 0',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                letterSpacing: '0.01em',
                            }}
                        >
                            Log Practice
                        </button>
                        <button
                            onClick={() => navigate(`/skills/${skill.id}`)}
                            style={{
                                background: 'transparent',
                                border: '1px solid #d8d0c0',
                                color: '#8a7d6a',
                                fontSize: '12px',
                                padding: '9px 13px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                            }}
                        >
                            →
                        </button>
                        <button
                            onClick={() => setShowConfirm(true)}
                            style={{
                                background: 'transparent',
                                border: '1px solid #d8d0c0',
                                color: '#c0a090',
                                fontSize: '12px',
                                padding: '9px 13px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                            }}
                        >
                            ×
                        </button>
                    </div>
                </div>
            </div>

            {/* log practice modal */}
            {showLogModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(58,48,32,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 50,
                    padding: '16px',
                }}>
                    <div style={{
                        background: '#f2ede4',
                        border: '1px solid #d8d0c0',
                        borderRadius: '18px',
                        padding: '28px',
                        width: '100%',
                        maxWidth: '360px',
                    }}>
                        <p style={{
                            fontFamily: "'Lora', serif",
                            fontSize: '20px',
                            color: '#3a3020',
                            marginBottom: '4px',
                        }}>
                            Log Practice
                        </p>
                        <p style={{
                            fontSize: '13px',
                            color: '#8a7d6a',
                            marginBottom: '20px',
                            fontWeight: 300,
                        }}>
                            {skill.name}
                        </p>

                        <div style={{ marginBottom: '14px' }}>
                            <label style={{
                                display: 'block',
                                fontSize: '12px',
                                color: '#8a7d6a',
                                marginBottom: '6px',
                            }}>
                                Duration (minutes)
                            </label>
                            <input
                                type="number"
                                value={duration}
                                onChange={e => setDuration(Number(e.target.value))}
                                min={1}
                                max={480}
                                style={inputStyle}
                            />
                        </div>

                        <div style={{ marginBottom: '22px' }}>
                            <label style={{
                                display: 'block',
                                fontSize: '12px',
                                color: '#8a7d6a',
                                marginBottom: '6px',
                            }}>
                                Notes (optional)
                            </label>
                            <textarea
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                                rows={3}
                                placeholder="what did you practice?"
                                style={{ ...inputStyle, resize: 'none' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                onClick={handleLogPractice}
                                disabled={logging}
                                style={{
                                    flex: 1,
                                    background: '#3a3020',
                                    color: '#f2ede4',
                                    border: 'none',
                                    borderRadius: '9px',
                                    padding: '11px 0',
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                    opacity: logging ? 0.7 : 1,
                                }}
                            >
                                {logging ? 'Logging...' : 'Log Practice'}
                            </button>
                            <button
                                onClick={() => setShowLogModal(false)}
                                style={{
                                    flex: 1,
                                    background: 'transparent',
                                    color: '#8a7d6a',
                                    border: '1px solid #d8d0c0',
                                    borderRadius: '9px',
                                    padding: '11px 0',
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default SkillCard;