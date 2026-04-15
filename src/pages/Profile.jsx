import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProfile, updateProfile, deleteAccount } from '../services/api';
import { showSuccess, showError } from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

const inputStyle = {
    width: '100%',
    background: '#ece6da',
    border: '1px solid #d8d0c0',
    borderRadius: '8px',
    padding: '12px 14px',
    fontSize: '14px',
    color: '#3a3020',
    outline: 'none',
    fontFamily: "'Inter', sans-serif",
};

function Profile() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [displayName, setDisplayName] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => { loadProfile(); }, []);

    const loadProfile = async () => {
        try {
            const res = await getProfile();
            setProfile(res.data);
            setDisplayName(res.data.displayName);
        } catch (err) {
            showError('failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateProfile(displayName);
            localStorage.setItem('displayName', displayName);
            showSuccess('profile updated!');
        } catch (err) {
            showError(err.response?.data?.error || 'failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        setShowDeleteConfirm(false);
        setDeleting(true);
        try {
            await deleteAccount();
            localStorage.removeItem('token');
            localStorage.removeItem('displayName');
            navigate('/login');
        } catch (err) {
            showError('failed to delete account');
            setDeleting(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading profile..." />;

    const card = {
        background: '#ece6da',
        border: '1px solid #d8d0c0',
        borderRadius: '14px',
        padding: '24px',
        marginBottom: '14px',
    };

    return (
        <>
            {showDeleteConfirm && (
                <ConfirmModal
                    title="Delete account?"
                    message="This will permanently delete your account, all your skills, history and data. This cannot be undone."
                    confirmLabel="Delete my account"
                    onConfirm={handleDeleteAccount}
                    onCancel={() => setShowDeleteConfirm(false)}
                />
            )}

            <div style={{ maxWidth: '640px', margin: '0 auto', padding: '40px 24px' }}>
                <h1 style={{ fontFamily: "'Lora', serif", fontSize: '28px', fontWeight: 400, color: '#3a3020', marginBottom: '6px' }}>
                    Profile
                </h1>
                <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '32px', fontWeight: 300 }}>
                    Manage your account details
                </p>

                {/* display name */}
                <div style={card}>
                    <form onSubmit={handleSave}>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Email</label>
                            <input
                                type="text"
                                value={profile?.email || ''}
                                disabled
                                style={{ ...inputStyle, background: '#f2ede4', color: '#8a7d6a', cursor: 'not-allowed' }}
                            />
                            <p style={{ fontSize: '11px', color: '#c0b8a8', marginTop: '4px' }}>Email cannot be changed</p>
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#8a7d6a', marginBottom: '6px' }}>Display Name</label>
                            <input
                                type="text"
                                value={displayName}
                                onChange={e => setDisplayName(e.target.value)}
                                style={inputStyle}
                                required
                                autoComplete="off"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                width: '100%',
                                background: '#3a3020',
                                color: '#f2ede4',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '12px 0',
                                fontSize: '13px',
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                                opacity: saving ? 0.7 : 1,
                            }}
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>

                {/* password */}
                <div style={card}>
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '18px', fontWeight: 400, color: '#3a3020', marginBottom: '4px' }}>
                        Password
                    </p>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '12px', fontWeight: 300 }}>
                        Need to change your password?
                    </p>
                    <Link
                        to="/reset-password"
                        style={{ fontSize: '13px', color: '#3a3020', textDecoration: 'underline', textUnderlineOffset: '2px' }}
                    >
                        Reset Password
                    </Link>
                </div>

                {/* danger zone */}
                <div style={{ ...card, border: '1px solid #d8a090' }}>
                    <p style={{ fontFamily: "'Lora', serif", fontSize: '18px', fontWeight: 400, color: '#9a4030', marginBottom: '4px' }}>
                        Danger Zone
                    </p>
                    <p style={{ fontSize: '13px', color: '#8a7d6a', marginBottom: '16px', fontWeight: 300 }}>
                        Permanently delete your account and all your skills, history and data. This cannot be undone.
                    </p>
                    <button
                        onClick={() => setShowDeleteConfirm(true)}
                        disabled={deleting}
                        style={{
                            background: 'transparent',
                            border: '1px solid #9a4030',
                            color: '#9a4030',
                            borderRadius: '8px',
                            padding: '9px 18px',
                            fontSize: '13px',
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                            opacity: deleting ? 0.7 : 1,
                        }}
                    >
                        {deleting ? 'Deleting...' : 'Delete Account'}
                    </button>
                </div>
            </div>
        </>
    );
}

export default Profile;