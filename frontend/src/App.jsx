import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import { Loader } from './components/common';
import 'react-toastify/dist/ReactToastify.css';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Candidate Pages
import CandidateDashboard from './pages/candidate/Dashboard';
import JobSearch from './pages/candidate/JobSearch';
import Applications from './pages/candidate/Applications';
import ResumeView from './pages/candidate/ResumeView';

// Recruiter Pages
import RecruiterDashboard from './pages/recruiter/Dashboard';
import JobManager from './pages/recruiter/JobManager';
import CreateJob from './pages/recruiter/CreateJob';
import Applicants from './pages/recruiter/Applicants';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';

/**
 * Protected Route - redirects to login if not authenticated
 */
function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <Loader text="Loading..." />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    const routes = { admin: '/admin/dashboard', recruiter: '/recruiter/dashboard', candidate: '/candidate/dashboard' };
    return <Navigate to={routes[user.role] || '/login'} replace />;
  }

  return children;
}

/**
 * Public Route - redirects to dashboard if already authenticated
 */
function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <Loader text="Loading..." />
      </div>
    );
  }

  if (user) {
    const routes = { admin: '/admin/dashboard', recruiter: '/recruiter/dashboard', candidate: '/candidate/dashboard' };
    return <Navigate to={routes[user.role] || '/candidate/dashboard'} replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />

      {/* Candidate Routes */}
      <Route path="/candidate/dashboard" element={<ProtectedRoute roles={['candidate']}><CandidateDashboard /></ProtectedRoute>} />
      <Route path="/candidate/jobs" element={<ProtectedRoute roles={['candidate']}><JobSearch /></ProtectedRoute>} />
      <Route path="/candidate/applications" element={<ProtectedRoute roles={['candidate']}><Applications /></ProtectedRoute>} />
      <Route path="/candidate/resume" element={<ProtectedRoute roles={['candidate']}><ResumeView /></ProtectedRoute>} />

      {/* Recruiter Routes */}
      <Route path="/recruiter/dashboard" element={<ProtectedRoute roles={['recruiter']}><RecruiterDashboard /></ProtectedRoute>} />
      <Route path="/recruiter/jobs" element={<ProtectedRoute roles={['recruiter']}><JobManager /></ProtectedRoute>} />
      <Route path="/recruiter/jobs/create" element={<ProtectedRoute roles={['recruiter']}><CreateJob /></ProtectedRoute>} />
      <Route path="/recruiter/jobs/:jobId/applicants" element={<ProtectedRoute roles={['recruiter']}><Applicants /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false}
          newestOnTop closeOnClick pauseOnHover theme="light" />
      </AuthProvider>
    </BrowserRouter>
  );
}
