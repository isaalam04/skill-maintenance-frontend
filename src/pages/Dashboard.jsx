import React, { useState, useEffect, useCallback } from 'react';
import {
    getSkills, addSkill, getDashboardSummary,
    getReminders, dismissReminder, refreshSkills, getTags
} from '../services/api';
import SkillCard from '../components/SkillCard';
import SkeletonCard from '../components/SkeletonCard';
import { showSuccess, showError } from '../components/Toast';

const SKILL_PACKS = {
    'Backend Developer': [
        { name: 'Java', skillType: 'TECHNICAL' },
        { name: 'Spring Boot', skillType: 'TECHNICAL' },
        { name: 'SQL', skillType: 'TECHNICAL' },
        { name: 'REST APIs', skillType: 'TECHNICAL' },
        { name: 'PostgreSQL', skillType: 'TECHNICAL' },
    ],
    'Frontend Developer': [
        { name: 'React', skillType: 'TECHNICAL' },
        { name: 'JavaScript', skillType: 'TECHNICAL' },
        { name: 'CSS', skillType: 'TECHNICAL' },
        { name: 'HTML', skillType: 'TECHNICAL' },
        { name: 'TypeScript', skillType: 'TECHNICAL' },
    ],
    'Data Scientist': [
        { name: 'Python', skillType: 'TECHNICAL' },
        { name: 'Statistics', skillType: 'THEORETICAL' },
        { name: 'Machine Learning', skillType: 'THEORETICAL' },
        { name: 'SQL', skillType: 'TECHNICAL' },
        { name: 'Pandas', skillType: 'TECHNICAL' },
    ],
    'Full Stack': [
        { name: 'Java', skillType: 'TECHNICAL' },
        { name: 'React', skillType: 'TECHNICAL' },
        { name: 'SQL', skillType: 'TECHNICAL' },
        { name: 'Git', skillType: 'TECHNICAL' },
        { name: 'Docker', skillType: 'TECHNICAL' },
    ],
};

const inputStyle = {
    background: '#ece6da',
    border: '1px solid #d8d0c0',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '13px',
    color: '#3a3020',
    outline: 'none',
    fontFamily: "'Inter', sans-serif",
};

const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function getDateLine() {
    const d = new Date();
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function getHealthSummary(skills) {
    if (!skills || skills.length === 0) return 'no skills tracked yet';
    const atRisk = skills.filter(s => s.inForgettingZone).length;
    const avg = Math.round(skills.reduce((a, b) => a + b.healthScore, 0) / skills.length);
    if (atRisk > 0) return `${atRisk} skill${atRisk > 1 ? 's' : ''} need attention`;
    return `avg health ${avg}% · all looking good`;
}

function Dashboard() {
    const [skills, setSkills] = useState([]);
    const [summary, setSummary] = useState(null);
    const [reminders, setReminders] = useState([]);
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddSkill, setShowAddSkill] = useState(false);
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [newSkill, setNewSkill] = useState({ name: '', skillType: 'TECHNICAL', proficiencyLevel: 'Beginner' });
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('health');
    const [selectedTag, setSelectedTag] = useState(null);
    const displayName = localStorage.getItem('displayName');

    const handleKeyDown = useCallback((e) => {
        if (e.key === 'n' && !showAddSkill && !showOnboarding && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') setShowAddSkill(true);
        if (e.key === 'Escape') { setShowAddSkill(false); setShowOnboarding(false); }
    }, [showAddSkill, showOnboarding]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            await refreshSkills();
            const [skillsRes, summaryRes, remindersRes, tagsRes] = await Promise.all([
                getSkills(), getDashboardSummary(), getReminders(), getTags(),
            ]);
            setSkills(skillsRes.data);
            setSummary(summaryRes.data);
            setReminders(remindersRes.data);
            setTags(tagsRes.data);
            if (skillsRes.data.length === 0) setShowOnboarding(true);
        } catch (err) {
            console.error('failed to load data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddSkill = async (e) => {
        e.preventDefault();
        try {
            await addSkill(newSkill);
            showSuccess(`${newSkill.name} added!`);
            setNewSkill({ name: '', skillType: 'TECHNICAL', proficiencyLevel: 'Beginner' });
            setShowAddSkill(false);
            setError('');
            loadData();
        } catch (err) {
            const msg = err.response?.data?.error || 'failed to add skill';
            setError(msg);
            showError(msg);
        }
    };

    const handleImportPack = async (packName) => {
        try {
            for (const skill of SKILL_PACKS[packName]) {
                await addSkill({ ...skill, proficiencyLevel: 'Intermediate' });
            }
            showSuccess(`${packName} pack imported!`);
            setShowOnboarding(false);
            loadData();
        } catch (err) {
            showError('failed to import skill pack');
        }
    };

    const handleDismissReminder = async (id) => {
        try {
            await dismissReminder(id);
            setReminders(prev => prev.filter(r => r.id !== id));
        } catch (err) {
            showError('failed to dismiss reminder');
        }
    };

    const filteredSkills = skills
        .filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
        .filter(s => selectedTag ? s.tags?.some(t => t.id === selectedTag) : true)
        .sort((a, b) => {
            if (sortBy === 'health') return a.healthScore - b.healthScore;
            if (sortBy === 'health-desc') return b.healthScore - a.healthScore;
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            if (sortBy === 'type') return a.skillType.localeCompare(b.skillType);
            return 0;
        });

    const modalOverlay = {
        position: 'fixed', inset: 0,
        background: 'rgba(58,48,32,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 50, padding: '16px',
    };

    const modalBox = {
        background: '#f2ede4',
        border: '1px solid #d8d0c0',
        borderRadius: '18px',
        padding: '32px',
        width: '100%',
        maxWidth: '440px',
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '44px 40px' }}>

            {/* onboarding modal */}
            {showOnboarding && (
                <div style={modalOverlay}>
                    <div style={{ ...modalBox, maxWidth: '520px' }}>
                        <p style={{ fontFamily: "'Lora', serif", fontSize: '22px', fontWeight: 400, color: '#3a3020', marginBottom: '8px' }}>
                            Welcome to the Skill Maintenance Platform
                        </p>
                        <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '24px', fontWeight: 300, lineHeight: 1.6 }}>
                            Track your skills before they decay. Import a skill pack or add skills manually.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
                            {Object.keys(SKILL_PACKS).map(pack => (
                                <button key={pack} onClick={() => handleImportPack(pack)} style={{
                                    background: '#ece6da', border: '1px solid #d8d0c0', borderRadius: '10px',
                                    padding: '14px', textAlign: 'left', cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                                }}>
                                    <p style={{ fontSize: '13px', fontWeight: 500, color: '#3a3020', marginBottom: '3px' }}>{pack}</p>
                                    <p style={{ fontSize: '11px', color: '#8a7d6a' }}>{SKILL_PACKS[pack].slice(0, 3).map(s => s.name).join(', ')}...</p>
                                </button>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => { setShowOnboarding(false); setShowAddSkill(true); }} style={{
                                flex: 1, background: '#3a3020', color: '#f2ede4', border: 'none',
                                borderRadius: '9px', padding: '11px 0', fontSize: '13px', cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                            }}>
                                Add Manually
                            </button>
                            <button onClick={() => setShowOnboarding(false)} style={{
                                flex: 1, background: 'transparent', color: '#8a7d6a',
                                border: '1px solid #d8d0c0', borderRadius: '9px', padding: '11px 0',
                                fontSize: '13px', cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                            }}>
                                Skip
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px' }}>
                <div>
                    <p style={{ fontSize: '11px', color: '#b0a898', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 400, marginBottom: '8px' }}>
                        {getDateLine()}
                    </p>
                    <h1 style={{ fontFamily: "'Lora', serif", fontSize: '32px', fontWeight: 400, color: '#3a3020', lineHeight: 1.2, marginBottom: '6px' }}>
                        Welcome back, {displayName}
                    </h1>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', fontWeight: 300, fontStyle: 'italic', fontFamily: "'Lora', serif" }}>
                        {summary ? getHealthSummary(skills) : 'loading your skills...'}
                    </p>
                </div>
                <button onClick={() => setShowAddSkill(true)} style={{
                    background: '#3a3020', color: '#f2ede4', border: 'none',
                    borderRadius: '9px', padding: '11px 20px', fontSize: '13px',
                    cursor: 'pointer', fontFamily: "'Inter', sans-serif',letterSpacing: '0.01em",
                    flexShrink: 0, marginTop: '8px',
                }}>
                    + Add Skill
                </button>
            </div>

            {/* summary stats — single connected block */}
            {summary && (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    background: '#d8d0c0',
                    gap: '1px',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    marginBottom: '44px',
                }}>
                    {[
                        { val: summary.totalSkills, label: 'Total Skills', colour: '#3a3020' },
                        { val: `${summary.averageHealthScore}%`, label: 'Avg Health', colour: '#5a7a3a' },
                        { val: summary.skillsInForgettingZone, label: 'Forgetting Zone', colour: '#9a4030' },
                        { val: summary.practiceStreak, label: 'Day Streak', colour: '#6a5d4a' },
                    ].map(({ val, label, colour }) => (
                        <div key={label} style={{ background: '#ece6da', padding: '20px', textAlign: 'center' }}>
                            <p style={{ fontSize: '10px', color: '#b0a898', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
                                {label}
                            </p>
                            <p style={{ fontFamily: "'Lora', serif", fontSize: '32px', fontWeight: 400, color: colour, lineHeight: 1 }}>
                                {val}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* reminders */}
            {reminders.length > 0 && (
                <div style={{ marginBottom: '32px' }}>
                    <p style={{ fontSize: '10px', color: '#b0a898', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '12px' }}>
                        Active Reminders
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {reminders.map(reminder => (
                            <div key={reminder.id} style={{
                                background: '#f0dfc0', border: '1px solid #d8b880',
                                borderRadius: '10px', padding: '12px 16px',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            }}>
                                <p style={{ fontSize: '13px', color: '#7a5020', fontWeight: 300 }}>{reminder.message}</p>
                                <button onClick={() => handleDismissReminder(reminder.id)} style={{
                                    fontSize: '12px', color: '#8a7d6a', background: 'none',
                                    border: 'none', cursor: 'pointer', marginLeft: '16px',
                                    fontFamily: "'Inter', sans-serif",
                                }}>
                                    Dismiss
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* search + sort */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <input
                    type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search skills..."
                    style={{ ...inputStyle, flex: 1, minWidth: '200px' }}
                />
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                        style={{ ...inputStyle, cursor: 'pointer' }}>
                    <option value="health">Lowest Health First</option>
                    <option value="health-desc">Highest Health First</option>
                    <option value="name">Name A–Z</option>
                    <option value="type">Skill Type</option>
                </select>
            </div>

            {/* tag filters */}
            {tags.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '20px' }}>
                    {[{ id: null, name: 'All' }, ...tags].map(tag => (
                        <button key={tag.id} onClick={() => setSelectedTag(tag.id)} style={{
                            fontSize: '11px', padding: '5px 12px', borderRadius: '20px',
                            border: '1px solid', cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                            background: selectedTag === tag.id ? '#3a3020' : 'transparent',
                            color: selectedTag === tag.id ? '#f2ede4' : '#8a7d6a',
                            borderColor: selectedTag === tag.id ? '#3a3020' : '#d8d0c0',
                        }}>
                            {tag.name}
                        </button>
                    ))}
                </div>
            )}

            {/* add skill modal */}
            {showAddSkill && (
                <div style={modalOverlay}>
                    <div style={modalBox}>
                        <p style={{ fontFamily: "'Lora', serif", fontSize: '22px', fontWeight: 400, color: '#3a3020', marginBottom: '24px' }}>
                            Add New Skill
                        </p>
                        {error && (
                            <div style={{ background: '#f0d0c8', border: '1px solid #d8a090', color: '#7a3020', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
                                {error}
                            </div>
                        )}
                        <form onSubmit={handleAddSkill}>
                            <div style={{ marginBottom: '14px' }}>
                                <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Skill Name</label>
                                <input type="text" value={newSkill.name} onChange={e => setNewSkill({ ...newSkill, name: e.target.value })}
                                       style={{ ...inputStyle, width: '100%' }} placeholder="e.g. Spanish, Java, Piano" required autoFocus />
                            </div>
                            <div style={{ marginBottom: '14px' }}>
                                <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Skill Type</label>
                                <select value={newSkill.skillType} onChange={e => setNewSkill({ ...newSkill, skillType: e.target.value })}
                                        style={{ ...inputStyle, width: '100%', cursor: 'pointer' }}>
                                    <option value="LANGUAGE">Language — decays fastest</option>
                                    <option value="TECHNICAL">Technical — decays medium-fast</option>
                                    <option value="THEORETICAL">Theoretical — decays medium</option>
                                    <option value="PHYSICAL">Physical — decays slowest</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Proficiency Level</label>
                                <select value={newSkill.proficiencyLevel} onChange={e => setNewSkill({ ...newSkill, proficiencyLevel: e.target.value })}
                                        style={{ ...inputStyle, width: '100%', cursor: 'pointer' }}>
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                    <option value="Mastery">Mastery</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button type="submit" style={{
                                    flex: 1, background: '#3a3020', color: '#f2ede4', border: 'none',
                                    borderRadius: '9px', padding: '11px 0', fontSize: '13px',
                                    cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                                }}>
                                    Add Skill
                                </button>
                                <button type="button" onClick={() => { setShowAddSkill(false); setError(''); }} style={{
                                    flex: 1, background: 'transparent', color: '#8a7d6a',
                                    border: '1px solid #d8d0c0', borderRadius: '9px', padding: '11px 0',
                                    fontSize: '13px', cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                                }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* skills section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <p style={{ fontSize: '10px', color: '#b0a898', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                    Your Skills {filteredSkills.length !== skills.length && `(${filteredSkills.length} of ${skills.length})`}
                </p>
                <p style={{ fontSize: '12px', color: '#c8c0b0', fontStyle: 'italic', fontFamily: "'Lora', serif" }}>
                    Press N to add
                </p>
            </div>

            {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
                    {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
                </div>
            ) : skills.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '22px', color: '#3a3020', marginBottom: '8px' }}>No skills yet</p>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '24px', fontWeight: 300 }}>
                        Add your first skill to start tracking decay
                    </p>
                    <button onClick={() => setShowOnboarding(true)} style={{
                        background: '#3a3020', color: '#f2ede4', border: 'none',
                        borderRadius: '9px', padding: '11px 22px', fontSize: '13px',
                        cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                    }}>
                        Get Started
                    </button>
                </div>
            ) : filteredSkills.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '22px', color: '#3a3020', marginBottom: '8px' }}>
                        No skills match your filters
                    </p>
                    <button onClick={() => { setSearch(''); setSelectedTag(null); }} style={{
                        background: 'none', border: 'none', color: '#8a7d6a', fontSize: '13px',
                        cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: '2px',
                        fontFamily: "'Inter', sans-serif",
                    }}>
                        Clear filters
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
                    {filteredSkills.map(skill => <SkillCard key={skill.id} skill={skill} onUpdate={loadData} />)}
                </div>
            )}
        </div>
    );
}

export default Dashboard;