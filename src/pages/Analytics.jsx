import React, { useState, useEffect } from 'react';
import { getWeeklyReport, getLeaderboard, getBestPracticeTime } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

function Analytics() {
    const [weeklyReport, setWeeklyReport] = useState(null);
    const [leaderboard, setLeaderboard] = useState(null);
    const [practiceTime, setPracticeTime] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadAnalytics(); }, []);

    const loadAnalytics = async () => {
        try {
            const [weeklyRes, leaderboardRes, practiceRes] = await Promise.all([
                getWeeklyReport(), getLeaderboard(), getBestPracticeTime(),
            ]);
            setWeeklyReport(weeklyRes.data);
            setLeaderboard(leaderboardRes.data);
            setPracticeTime(practiceRes.data);
        } catch (err) {
            console.error('failed to load analytics:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading analytics..." />;

    const card = { background: '#ece6da', border: '1px solid #d8d0c0', borderRadius: '14px', padding: '24px', marginBottom: '0' };
    const sectionTitle = { fontFamily: "'Lora', serif", fontSize: '18px', fontWeight: 400, color: '#3a3020', marginBottom: '16px' };
    const metricCard = { background: '#f2ede4', border: '1px solid #d8d0c0', borderRadius: '10px', padding: '14px', textAlign: 'center' };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontFamily: "'Lora', serif", fontSize: '28px', fontWeight: 400, color: '#3a3020', marginBottom: '6px' }}>Analytics</h1>
                <p style={{ fontSize: '13px', color: '#8a7d6a', fontWeight: 300 }}>Your skill maintenance insights</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>

                {weeklyReport && (
                    <div style={card}>
                        <p style={sectionTitle}>Weekly Report</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                            {[
                                { val: weeklyReport.totalPracticeSessions, label: 'Sessions', colour: '#6a8a40' },
                                { val: weeklyReport.skillsImproved, label: 'Skills Practiced', colour: '#3a3020' },
                                { val: weeklyReport.skillsLost, label: 'Skills Lost', colour: '#9a4030' },
                                { val: weeklyReport.overallTrend === 'improving' ? 'Up' : weeklyReport.overallTrend === 'declining' ? 'Down' : 'Stable', label: 'Trend', colour: weeklyReport.overallTrend === 'improving' ? '#6a8a40' : weeklyReport.overallTrend === 'declining' ? '#9a4030' : '#8a7040' },
                            ].map(({ val, label, colour }) => (
                                <div key={label} style={metricCard}>
                                    <p style={{ fontFamily: "'Lora', serif", fontSize: '22px', fontWeight: 400, color: colour, marginBottom: '4px' }}>{val}</p>
                                    <p style={{ fontSize: '10px', color: '#8a7d6a', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
                                </div>
                            ))}
                        </div>
                        {weeklyReport.mostNeglectedSkills?.length > 0 && (
                            <div>
                                <p style={{ fontSize: '11px', color: '#8a7d6a', marginBottom: '8px' }}>Most neglected</p>
                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                    {weeklyReport.mostNeglectedSkills.map(skill => (
                                        <span key={skill} style={{ fontSize: '11px', background: '#f0d0c8', color: '#7a3020', border: '1px solid #d8a090', padding: '3px 10px', borderRadius: '20px' }}>{skill}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {leaderboard && (
                    <div style={card}>
                        <p style={sectionTitle}>Skill Leaderboard</p>
                        <p style={{ fontSize: '11px', color: '#6a8a40', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Healthiest</p>
                        {leaderboard.healthiest?.map((entry, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #d8d0c0', fontSize: '13px' }}>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <span style={{ color: '#c0b8a8', fontSize: '11px', width: '16px' }}>{i + 1}.</span>
                                    <span style={{ color: '#3a3020' }}>{entry.skillName}</span>
                                </div>
                                <span style={{ color: '#6a8a40', fontWeight: 500 }}>{entry.healthScore}%</span>
                            </div>
                        ))}
                        <p style={{ fontSize: '11px', color: '#9a4030', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '16px 0 8px' }}>Most At Risk</p>
                        {leaderboard.mostAtRisk?.map((entry, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #d8d0c0', fontSize: '13px' }}>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <span style={{ color: '#c0b8a8', fontSize: '11px', width: '16px' }}>{i + 1}.</span>
                                    <span style={{ color: '#3a3020' }}>{entry.skillName}</span>
                                </div>
                                <span style={{ color: '#9a4030', fontWeight: 500 }}>{entry.healthScore}%</span>
                            </div>
                        ))}
                    </div>
                )}

                {practiceTime && (
                    <div style={card}>
                        <p style={sectionTitle}>Practice Patterns</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                            {[
                                { val: practiceTime.currentStreak, label: 'Current Streak', colour: '#6a5d8a' },
                                { val: practiceTime.longestStreak, label: 'Best Streak', colour: '#8a7040' },
                                { val: practiceTime.averageSessionsPerWeek, label: 'Avg/Week', colour: '#6a8a40' },
                            ].map(({ val, label, colour }) => (
                                <div key={label} style={metricCard}>
                                    <p style={{ fontFamily: "'Lora', serif", fontSize: '22px', fontWeight: 400, color: colour, marginBottom: '4px' }}>{val}</p>
                                    <p style={{ fontSize: '10px', color: '#8a7d6a', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
                                </div>
                            ))}
                        </div>
                        {practiceTime.bestDay && practiceTime.bestDay !== 'no data' && (
                            <p style={{ fontSize: '13px', color: '#8a7d6a', textAlign: 'center' }}>
                                You practice most on <span style={{ color: '#3a3020', fontWeight: 500 }}>{practiceTime.bestDay}</span>
                            </p>
                        )}
                    </div>
                )}

                {practiceTime?.sessionsByDay && (
                    <div style={card}>
                        <p style={sectionTitle}>Sessions by Day</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {Object.entries(practiceTime.sessionsByDay).map(([day, count]) => (
                                <div key={day} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <span style={{ fontSize: '12px', color: '#8a7d6a', textTransform: 'capitalize', width: '72px' }}>{day}</span>
                                    <div style={{ flex: 1, background: '#d8d0c0', borderRadius: '2px', height: '3px' }}>
                                        <div style={{ background: '#7a9a5a', height: '3px', borderRadius: '2px', width: `${Math.min(count * 20, 100)}%` }} />
                                    </div>
                                    <span style={{ fontSize: '12px', color: '#3a3020', width: '16px', textAlign: 'right' }}>{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Analytics;