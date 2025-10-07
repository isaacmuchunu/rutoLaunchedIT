import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import HomePage from './pages/HomePage';
import PromiseListPage from './pages/PromiseListPage';
import PromiseDetailPage from './pages/PromiseDetailPage';
import StatisticsDashboard from './pages/StatisticsDashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import MySubmissionsPage from './pages/MySubmissionsPage';
import WatchlistPage from './pages/WatchlistPage';
import SubmitPromisePage from './pages/SubmitPromisePage';
import EditPromisePage from './pages/EditPromisePage';
import ModerationPanel from './pages/ModerationPanel';
import AdminDashboard from './components/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/promises" element={<PromiseListPage />} />
          <Route path="/promises/:id" element={<PromiseDetailPage />} />
          <Route path="/submit-promise" element={<SubmitPromisePage />} />
          <Route path="/edit-promise/:id" element={<EditPromisePage />} />
          <Route path="/statistics" element={<StatisticsDashboard />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/my-submissions" element={<MySubmissionsPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
         <Route path="/admin" element={<AdminDashboard />} />
         <Route path="/moderation" element={<ModerationPanel />} />
         <Route path="/admin-dashboard" element={<AdminDashboard />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;