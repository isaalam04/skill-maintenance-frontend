import React, { useState, useEffect } from 'react';
import { getCemetery, reviveSkill } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

function Cemetery() {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviving, setReviving] = useState(null);

    useEffect(() => { loadCemetery(); }, []);

    const loadCemetery = async () => {
        try {
            const res = await getCemetery();
            setEntries(res.data);
        } catch (err) {
            console.error('failed to load cemetery:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleRevive = async (id) => {
        setReviving(id);
        try {
            await reviveSkill(id);
            loadCemetery();
        } catch (err) {
            console.error('failed to revive skill:', err);
        } finally {
            setReviving(null);
        }
    };

    if (loading) return <LoadingSpinner message="Loading cemetery..." />;

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontFamily: "'Lora', serif", fontSize: '28px', fontWeight: 400, color: '#3a3020', marginBottom: '6px' }}>
                    Skill Cemetery
                </h1>
                <p style={{ fontSize: '13px', color: '#8a7d6a', fontWeight: 300 }}>
                    Skills that reached 0% health. Relearning always takes more effort than maintaining.
                </p>
            </div>

            {entries.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '20px', color: '#3a3020', marginBottom: '8px' }}>The cemetery is empty</p>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', fontWeight: 300 }}>Keep practising and it'll stay that way</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
                    {entries.map(entry => (
                        <div key={entry.id} style={{ background: '#ece6da', border: '1px solid #d8d0c0', borderRadius: '14px', padding: '20px', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: '#9a4030' }} />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                <div>
                                    <p style={{ fontFamily: "'Lora', serif", fontSize: '17px', fontWeight: 400, color: '#3a3020', marginBottom: '3px' }}>{entry.skillName}</p>
                                    <p style={{ fontSize: '10px', color: '#8a7d6a', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{entry.skillType}</p>
                                </div>
                                {entry.timesLost > 1 && (
                                    <span style={{ fontSize: '10px', padding: '3px 9px', borderRadius: '20px', background: '#f0d0c8', color: '#7a3020', border: '1px solid #d8a090' }}>
                    Lost {entry.timesLost}x
                  </span>
                                )}
                            </div>

                            {[
                                { label: 'Last level', value: entry.lastProficiencyLevel || 'Unknown', colour: '#3a3020' },
                                { label: 'Date lost', value: entry.dateLost, colour: '#3a3020' },
                                { label: 'Est. relearning', value: `~${entry.estimatedRelearningDays} days`, colour: '#9a4030' },
                            ].map(({ label, value, colour }) => (
                                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #d8d0c0', fontSize: '12px' }}>
                                    <span style={{ color: '#8a7d6a' }}>{label}</span>
                                    <span style={{ color: colour, fontWeight: colour !== '#3a3020' ? 500 : 400 }}>{value}</span>
                                </div>
                            ))}

                            <div style={{ marginTop: '16px' }}>
                                {!entry.revived ? (
                                    <button onClick={() => handleRevive(entry.id)} disabled={reviving === entry.id}
                                            style={{ width: '100%', background: 'transparent', border: '1px solid #3a3020', color: '#3a3020', borderRadius: '8px', padding: '9px 0', fontSize: '12px', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>
                                        {reviving === entry.id ? 'Reviving...' : 'Revive Skill'}
                                    </button>
                                ) : (
                                    <p style={{ textAlign: 'center', fontSize: '12px', color: '#8a7d6a', padding: '9px 0' }}>Already revived</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Cemetery;