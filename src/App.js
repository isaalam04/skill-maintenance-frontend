import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Cemetery from './pages/Cemetery';
import Analytics from './pages/Analytics';
import SkillDetail from './pages/SkillDetail';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import PasswordReset from './pages/PasswordReset';
import NotFound from './pages/NotFound';
import Navbar from './components/Navbar';

// checks if the user is logged in by looking for a token in localStorage
// if no token found, redirect to login page
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

// wraps a private page with the navbar
const WithNav = ({ children }) => (
    <>
      <Navbar />
      {children}
    </>
);

function App() {
  return (
      <Router>
        <div style={{ minHeight: '100vh', background: '#f2ede4', color: '#3a3020' }}>
          <Routes>
            {/* public routes — no login needed */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/reset-password" element={<PasswordReset />} />

            {/* private routes — redirects to login if not authenticated */}
            <Route path="/" element={
              <PrivateRoute><WithNav><Dashboard /></WithNav></PrivateRoute>
            } />
            <Route path="/cemetery" element={
              <PrivateRoute><WithNav><Cemetery /></WithNav></PrivateRoute>
            } />
            <Route path="/analytics" element={
              <PrivateRoute><WithNav><Analytics /></WithNav></PrivateRoute>
            } />
            <Route path="/skills/:id" element={
              <PrivateRoute><WithNav><SkillDetail /></WithNav></PrivateRoute>
            } />
            <Route path="/profile" element={
              <PrivateRoute><WithNav><Profile /></WithNav></PrivateRoute>
            } />
            <Route path="/settings" element={
              <PrivateRoute><WithNav><Settings /></WithNav></PrivateRoute>
            } />

            {/* 404 page for unknown routes */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
  );
}

export default App;