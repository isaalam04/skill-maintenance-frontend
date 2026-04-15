import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSkill, getSkillHistory, simulateSkill, logPractice } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import HealthRing from '../components/HealthRing';
import { showSuccess, showError } from '../components/Toast';

function getAccentColour(health) {
    if (health >= 70) return '#7a9a5a';
    if (health >= 50) return '#b87840';
    return '#9a4030';
}

function SkillDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [skill, setSkill] = useState(null);
    const [history, setHistory] = useState([]);
    const [simulation, setSimulation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [logging, setLogging] = useState(false);
    const [showLogModal, setShowLogModal] = useState(false);
    const [duration, setDuration] = useState(30);
    const [notes, setNotes] = useState('');

    useEffect(() => { loadSkillData(); }, [id]);

    const loadSkillData = async () => {
        try {
            const [skillRes, historyRes, simRes] = await Promise.all([
                getSkill(id),
                getSkillHistory(id),
                simulateSkill(id, 30),
            ]);
            setSkill(skillRes.data);
            setHistory(historyRes.data);
            setSimulation(simRes.data);
        } catch (err) {
            console.error('failed to load skill:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogPractice = async () => {
        setLogging(true);
        try {
            await logPractice(id, duration, notes);
            showSuccess(`${skill.name} — ${duration} min logged!`);
            setShowLogModal(false);
            setNotes('');
            setDuration(30);
            loadSkillData();
        } catch (err) {
            showError('failed to log practice');
        } finally {
            setLogging(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading skill..." />;
    if (!skill) return (
        <div style={{ textAlign: 'center', padding: '80px', color: '#8a7d6a' }}>
            Skill not found
        </div>
    );

    const accent = getAccentColour(skill.healthScore);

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

    const card = {
        background: '#ece6da',
        border: '1px solid #d8d0c0',
        borderRadius: '14px',
        padding: '24px',
        marginBottom: '14px',
        position: 'relative',
        overflow: 'hidden',
    };

    const strip = {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: accent,
    };

    // for the projection chart — find the max value to scale bars correctly
    const projectionPoints = simulation?.projection?.filter((_, i) => i % 3 === 0) || [];
    const maxHealth = 100;

    // relearn days — show a meaningful value
    // if skill was just added (estimatedRelearningDays is 0 or very small) show minimum of 1
    const relearningDays = skill.estimatedRelearningDays < 1
        ? '< 1'
        : skill.estimatedRelearningDays;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>

            {/* back button */}
            <button
                onClick={() => navigate('/')}
                style={{
                    background: 'none',
                    border: 'none',
                    color: '#8a7d6a',
                    fontSize: '13px',
                    cursor: 'pointer',
                    marginBottom: '24px',
                    fontFamily: "'Inter', sans-serif",
                    textDecoration: 'underline',
                    textUnderlineOffset: '2px',
                    padding: 0,
                }}
            >
                Back to Dashboard
            </button>

            {/* skill header card */}
            <div style={card}>
                <div style={strip} />

                <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <HealthRing health={skill.healthScore} size={100} colour={accent} />
                    <div>
                        <h1 style={{ fontFamily: "'Lora', serif", fontSize: '26px', fontWeight: 400, color: '#3a3020', marginBottom: '4px' }}>
                            {skill.name}
                        </h1>
                        <p style={{ fontSize: '11px', color: '#8a7d6a', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                            {skill.skillType}
                        </p>
                        {skill.proficiencyLevel && (
                            <p style={{ fontSize: '13px', color: '#8a7d6a' }}>Level: {skill.proficiencyLevel}</p>
                        )}
                        {skill.inForgettingZone && (
                            <span style={{
                                display: 'inline-block',
                                marginTop: '8px',
                                fontSize: '11px',
                                padding: '3px 10px',
                                borderRadius: '20px',
                                background: '#f0d0c8',
                                color: '#7a3020',
                                border: '1px solid #d8a090',
                            }}>
                In Forgetting Zone
              </span>
                        )}
                    </div>
                </div>

                {/* decay stats */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '20px' }}>
                    {[
                        {
                            val: skill.daysUntilForgettingZone <= 0 ? 'Now' : `${skill.daysUntilForgettingZone}d`,
                            label: 'Days to Forgetting Zone',
                            colour: '#b87840',
                        },
                        {
                            val: skill.daysUntilDead <= 0 ? 'Now' : `${skill.daysUntilDead}d`,
                            label: 'Days Until Dead',
                            colour: '#9a4030',
                        },
                        {
                            val: `${relearningDays}d`,
                            label: 'Est. Relearn Time',
                            colour: '#6a5d8a',
                        },
                    ].map(({ val, label, colour }) => (
                        <div key={label} style={{
                            background: '#f2ede4',
                            border: '1px solid #d8d0c0',
                            borderRadius: '10px',
                            padding: '14px',
                            textAlign: 'center',
                        }}>
                            <p style={{ fontFamily: "'Lora', serif", fontSize: '22px', fontWeight: 400, color: colour, marginBottom: '4px' }}>
                                {val}
                            </p>
                            <p style={{ fontSize: '10px', color: '#8a7d6a', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                {label}
                            </p>
                        </div>
                    ))}
                </div>

                {/* log practice button */}
                <button
                    onClick={() => setShowLogModal(true)}
                    style={{
                        width: '100%',
                        background: 'transparent',
                        border: `1px solid ${accent}`,
                        color: accent,
                        borderRadius: '8px',
                        padding: '11px 0',
                        fontSize: '13px',
                        cursor: 'pointer',
                        fontFamily: "'Inter', sans-serif",
                    }}
                >
                    Log Practice Session
                </button>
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
                        borderRadius: '16px',
                        padding: '24px',
                        width: '100%',
                        maxWidth: '360px',
                    }}>
                        <p style={{ fontFamily: "'Lora', serif", fontSize: '18px', color: '#3a3020', marginBottom: '4px' }}>
                            Log Practice
                        </p>
                        <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '20px' }}>{skill.name}</p>

                        <div style={{ marginBottom: '14px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>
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

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>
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
                                    borderRadius: '8px',
                                    padding: '10px 0',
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
                                    borderRadius: '8px',
                                    padding: '10px 0',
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

            {/* 30-day decay projection */}
            {simulation && projectionPoints.length > 0 && (
                <div style={card}>
                    <div style={strip} />
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '18px', fontWeight: 400, color: '#3a3020', marginBottom: '6px' }}>
                        30-Day Decay Projection
                    </p>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '24px', fontWeight: 300 }}>
                        If you don't practice, your {skill.name} health will look like this:
                    </p>

                    {/* chart */}
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '120px', padding: '0 0 24px 0', position: 'relative' }}>

                        {/* horizontal gridlines */}
                        {[100, 75, 50, 25].map(pct => (
                            <div key={pct} style={{
                                position: 'absolute',
                                left: 0,
                                right: 0,
                                bottom: `${pct * 0.96}px`,
                                borderTop: `1px dashed ${pct === 50 ? '#d8a090' : '#e0d8c8'}`,
                                display: 'flex',
                                alignItems: 'center',
                            }}>
                <span style={{ fontSize: '9px', color: pct === 50 ? '#b87840' : '#c0b8a8', marginLeft: '4px', position: 'absolute', right: '-28px' }}>
                  {pct}%
                </span>
                            </div>
                        ))}

                        {/* bars */}
                        {projectionPoints.map((point, i) => {
                            const barColour = point.projectedHealth >= 70 ? '#7a9a5a'
                                : point.projectedHealth >= 50 ? '#b87840'
                                    : '#9a4030';
                            const barHeight = Math.max((point.projectedHealth / maxHealth) * 96, 2);

                            return (
                                <div
                                    key={point.day}
                                    style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}
                                    title={`Day ${point.day}: ${point.projectedHealth}%`}
                                >
                                    <div style={{
                                        width: '100%',
                                        height: `${barHeight}px`,
                                        background: barColour,
                                        borderRadius: '3px 3px 0 0',
                                        opacity: 0.85,
                                        transition: 'height 0.3s ease',
                                    }} />
                                    <span style={{ fontSize: '9px', color: '#c0b8a8', position: 'absolute', bottom: '6px' }}>
                    {i % 2 === 0 ? `${point.day}d` : ''}
                  </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* legend */}
                    <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
                        {[
                            { colour: '#7a9a5a', label: 'Healthy (70%+)' },
                            { colour: '#b87840', label: 'Declining (50-70%)' },
                            { colour: '#9a4030', label: 'Forgetting zone (<50%)' },
                        ].map(({ colour, label }) => (
                            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: colour }} />
                                <span style={{ fontSize: '10px', color: '#8a7d6a' }}>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* health history */}
            {history.length > 0 && (
                <div style={card}>
                    <div style={strip} />
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '18px', fontWeight: 400, color: '#3a3020', marginBottom: '16px' }}>
                        Health History
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {history.slice(-10).reverse().map((point, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '11px', color: '#8a7d6a', width: '80px', flexShrink: 0 }}>
                  {point.date}
                </span>
                                <div style={{ flex: 1, background: '#d8d0c0', borderRadius: '2px', height: '4px' }}>
                                    <div style={{
                                        background: getAccentColour(point.healthScore),
                                        height: '4px',
                                        borderRadius: '2px',
                                        width: `${point.healthScore}%`,
                                        transition: 'width 0.5s ease',
                                    }} />
                                </div>
                                <span style={{ fontSize: '11px', color: '#3a3020', width: '36px', textAlign: 'right', flexShrink: 0 }}>
                  {point.healthScore}%
                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default SkillDetail;