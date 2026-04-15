import axios from 'axios';

// base url of your spring boot backend
const API_BASE = 'http://localhost:8080';

// create an axios instance with the base url
const api = axios.create({
    baseURL: API_BASE,
});

// automatically attach the jwt token to every request
// the token is stored in localStorage after login
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// auth endpoints
export const register = (data) => api.post('/api/auth/register', data);
export const login = (data) => api.post('/api/auth/login', data);
export const requestPasswordReset = (email) => api.post(`/api/auth/reset-request?email=${email}`);
export const resetPassword = (email, token, newPassword) =>
    api.post(`/api/auth/reset-password?email=${email}&token=${token}&newPassword=${newPassword}`);

// skill endpoints
export const getSkills = () => api.get('/api/skills');
export const getSkill = (id) => api.get(`/api/skills/${id}`);
export const addSkill = (data) => api.post('/api/skills', data);
export const updateSkill = (id, params) => api.put(`/api/skills/${id}`, null, { params });
export const deleteSkill = (id) => api.delete(`/api/skills/${id}`);
export const logPractice = (id, durationMinutes, notes) =>
    api.post(`/api/skills/${id}/practice?durationMinutes=${durationMinutes}&notes=${notes}`);
export const refreshSkills = () => api.post('/api/skills/refresh');
export const getSkillHistory = (id) => api.get(`/api/skills/${id}/history`);
export const simulateSkill = (id, days) => api.get(`/api/skills/${id}/simulate?days=${days}`);
export const setDecayRate = (id, rate) => api.put(`/api/skills/${id}/decay-rate?rate=${rate}`);
export const getDashboardSummary = () => api.get('/api/skills/summary');

// cemetery endpoints
export const getCemetery = () => api.get('/api/skills/cemetery');
export const reviveSkill = (id) => api.post(`/api/skills/cemetery/${id}/revive`);

// reminder endpoints
export const getReminders = () => api.get('/api/skills/reminders');
export const dismissReminder = (id) => api.post(`/api/skills/reminders/${id}/dismiss`);

// analytics endpoints
export const getWeeklyReport = () => api.get('/api/analytics/weekly-report');
export const getLeaderboard = () => api.get('/api/analytics/leaderboard');
export const getBestPracticeTime = () => api.get('/api/analytics/best-practice-time');

// tag endpoints
export const getTags = () => api.get('/api/tags');
export const createTag = (name) => api.post(`/api/tags?name=${name}`);
export const deleteTag = (id) => api.delete(`/api/tags/${id}`);
export const addTagToSkill = (tagId, skillId) => api.post(`/api/tags/${tagId}/skills/${skillId}`);
export const removeTagFromSkill = (tagId, skillId) => api.delete(`/api/tags/${tagId}/skills/${skillId}`);
export const getSkillsByTag = (id) => api.get(`/api/tags/${id}/skills`);

// user endpoints
export const getProfile = () => api.get('/api/users/me');
export const updateProfile = (displayName) => api.put(`/api/users/me?displayName=${displayName}`);

// delete account
export const deleteAccount = () => api.delete('/api/users/me');

export default api;