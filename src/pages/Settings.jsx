import React, { useState, useEffect } from 'react';
import { getTags, createTag, deleteTag, getSkills, setDecayRate } from '../services/api';
import { showSuccess, showError } from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

const inputStyle = {
    background: '#ece6da',
    border: '1px solid #d8d0c0',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '13px',
    color: '#3a3020',
    outline: 'none',
    fontFamily: "'Inter', sans-serif",
    width: '100%',
};

function Settings() {
    const [tags, setTags] = useState([]);
    const [skills, setSkills] = useState([]);
    const [newTagName, setNewTagName] = useState('');
    const [selectedSkill, setSelectedSkill] = useState('');
    const [customRate, setCustomRate] = useState('');
    const [loading, setLoading] = useState(true);
    const [tagToDelete, setTagToDelete] = useState(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const [tagsRes, skillsRes] = await Promise.all([getTags(), getSkills()]);
            setTags(tagsRes.data);
            setSkills(skillsRes.data);
        } catch (err) {
            showError('failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTag = async (e) => {
        e.preventDefault();
        if (!newTagName.trim()) return;
        try {
            await createTag(newTagName.trim());
            showSuccess(`tag "${newTagName}" created!`);
            setNewTagName('');
            loadData();
        } catch (err) {
            showError('failed to create tag');
        }
    };

    const handleDeleteTag = async () => {
        if (!tagToDelete) return;
        try {
            await deleteTag(tagToDelete.id);
            showSuccess(`tag "${tagToDelete.name}" deleted`);
            setTagToDelete(null);
            loadData();
        } catch (err) {
            showError('failed to delete tag');
            setTagToDelete(null);
        }
    };

    const handleSetDecayRate = async (e) => {
        e.preventDefault();
        if (!selectedSkill || !customRate) return;
        try {
            await setDecayRate(selectedSkill, parseFloat(customRate));
            showSuccess('custom decay rate set!');
            setCustomRate('');
            setSelectedSkill('');
        } catch (err) {
            showError(err.response?.data?.error || 'failed to set decay rate');
        }
    };

    if (loading) return <LoadingSpinner message="Loading settings..." />;

    const card = {
        background: '#ece6da',
        border: '1px solid #d8d0c0',
        borderRadius: '14px',
        padding: '24px',
        marginBottom: '14px',
    };

    return (
        <>
            {tagToDelete && (
                <ConfirmModal
                    title="Delete tag?"
                    message={`This will remove the tag "${tagToDelete.name}" from all your skills.`}
                    confirmLabel="Delete"
                    onConfirm={handleDeleteTag}
                    onCancel={() => setTagToDelete(null)}
                />
            )}

            <div style={{ maxWidth: '640px', margin: '0 auto', padding: '40px 24px' }}>
                <h1 style={{ fontFamily: "'Lora', serif", fontSize: '28px', fontWeight: 400, color: '#3a3020', marginBottom: '6px' }}>
                    Settings
                </h1>
                <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '32px', fontWeight: 300 }}>
                    Manage tags and custom decay rates
                </p>

                {/* tags */}
                <div style={card}>
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '18px', fontWeight: 400, color: '#3a3020', marginBottom: '4px' }}>
                        Tags
                    </p>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '16px', fontWeight: 300 }}>
                        Group your skills e.g. "work", "hobbies", "languages"
                    </p>

                    <form onSubmit={handleCreateTag} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                        <input
                            type="text"
                            value={newTagName}
                            onChange={e => setNewTagName(e.target.value)}
                            placeholder="New tag name..."
                            style={{ ...inputStyle, flex: 1, width: 'auto' }}
                        />
                        <button
                            type="submit"
                            style={{
                                background: '#3a3020',
                                color: '#f2ede4',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '10px 16px',
                                fontSize: '13px',
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                flexShrink: 0,
                            }}
                        >
                            Create
                        </button>
                    </form>

                    {tags.length === 0 ? (
                        <p style={{ fontSize: '13px', color: '#c0b8a8' }}>No tags yet</p>
                    ) : (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {tags.map(tag => (
                                <div key={tag.id} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: '#f2ede4',
                                    border: '1px solid #d8d0c0',
                                    borderRadius: '20px',
                                    padding: '5px 12px',
                                }}>
                                    <span style={{ fontSize: '12px', color: '#3a3020' }}>{tag.name}</span>
                                    <button
                                        onClick={() => setTagToDelete(tag)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#c0a090',
                                            fontSize: '14px',
                                            cursor: 'pointer',
                                            padding: '0',
                                            lineHeight: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                        }}
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* custom decay rates */}
                <div style={card}>
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '18px', fontWeight: 400, color: '#3a3020', marginBottom: '4px' }}>
                        Custom Decay Rates
                    </p>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '12px', fontWeight: 300 }}>
                        Override the default decay rate for a specific skill
                    </p>
                    <div style={{
                        background: '#f2ede4',
                        border: '1px solid #d8d0c0',
                        borderRadius: '8px',
                        padding: '12px',
                        marginBottom: '16px',
                        fontSize: '12px',
                        color: '#8a7d6a',
                        lineHeight: 1.8,
                    }}>
                        Language: 0.05 · Technical: 0.03 · Theoretical: 0.02 · Physical: 0.01
                        <br />
                        <span style={{ color: '#c0b8a8', fontSize: '11px' }}>
              Lower = slower decay. Range: 0.001 – 1.0
            </span>
                    </div>

                    <form onSubmit={handleSetDecayRate}>
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>
                                Select Skill
                            </label>
                            <select
                                value={selectedSkill}
                                onChange={e => setSelectedSkill(e.target.value)}
                                style={inputStyle}
                                required
                            >
                                <option value="">Choose a skill...</option>
                                {skills.map(skill => (
                                    <option key={skill.id} value={skill.id}>
                                        {skill.name} ({skill.skillType}) — {skill.healthScore}%
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>
                                Custom Decay Rate
                            </label>
                            <input
                                type="number"
                                value={customRate}
                                onChange={e => setCustomRate(e.target.value)}
                                step="0.001"
                                min="0.001"
                                max="1.0"
                                placeholder="e.g. 0.02"
                                style={inputStyle}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            style={{
                                width: '100%',
                                background: '#3a3020',
                                color: '#f2ede4',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '11px 0',
                                fontSize: '13px',
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                            }}
                        >
                            Set Decay Rate
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

export default Settings;