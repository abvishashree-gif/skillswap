import React, { useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BookOpenCheck } from 'lucide-react';
import AppLayout from './components/AppLayout';
import Footer from './components/Footer';
import { SkillSwapProvider, useSkillSwap } from './context/SkillSwapContext';
import About from './pages/About';
import Contact from './pages/Contact';
import Dashboard from './pages/Dashboard';
import ExchangeRequests from './pages/ExchangeRequests';
import Feedback from './pages/Feedback';
import Help from './pages/Help';
import LearningSessions from './pages/LearningSessions';
import Login from './pages/Login';
import ManageSkills from './pages/ManageSkills';
import Profile from './pages/Profile';
import Register from './pages/Register';
import SearchSkills from './pages/SearchSkills';
import StudentProfile from './pages/StudentProfile';
import ThemeToggle from './components/ThemeToggle';
import { ThemeProvider } from './context/ThemeContext';
import Chat from './pages/Chat';
import Admin from './pages/Admin';

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, authChecking, globalError, currentStudent } = useSkillSwap();
  if (authChecking) {
    return (
      <div className="auth-page" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div className="card" style={{ textAlign: 'center', padding: '36px 44px' }}>
          <h3 style={{ color: '#172554', marginBottom: '8px' }}>Loading SkillSwap...</h3>
          <p style={{ color: '#475569' }}>Connecting to your student workspace</p>
        </div>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && currentStudent?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <AppLayout>
      {globalError && (
        <div className="alert alert-error" role="alert">
          <span>{globalError}</span>
        </div>
      )}
      {children}
    </AppLayout>
  );
}

function PublicOrAppRoute({ children }) {
  const { isAuthenticated } = useSkillSwap();
  if (isAuthenticated) {
    return <AppLayout>{children}</AppLayout>;
  }
  return (
    <div className="public-page-wrapper">
      <header className="auth-topbar">
        <Link to="/login" className="auth-brand">
          <div className="brand-icon">
            <BookOpenCheck size={22} />
          </div>
          <span>SkillSwap</span>
        </Link>
        <nav className="auth-topbar-links">
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/help">Help / FAQ</Link>
          <Link to="/login" className="btn btn-primary btn-sm">
            Login
          </Link>
        </nav>
        <ThemeToggle />
      </header>
      <main className="public-main">{children}</main>
      <Footer />
    </div>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useSkillSwap();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
        }
      />
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manage-skills"
        element={
          <ProtectedRoute>
            <ManageSkills />
          </ProtectedRoute>
        }
      />
      <Route
        path="/search-skills"
        element={
          <ProtectedRoute>
            <SearchSkills />
          </ProtectedRoute>
        }
      />
      <Route
        path="/students/:id"
        element={
          <ProtectedRoute>
            <StudentProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/exchange-requests"
        element={
          <ProtectedRoute>
            <ExchangeRequests />
          </ProtectedRoute>
        }
      />
      <Route
        path="/learning-sessions"
        element={
          <ProtectedRoute>
            <LearningSessions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/feedback"
        element={
          <ProtectedRoute>
            <Feedback />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <Admin />
          </ProtectedRoute>
        }
      />

      <Route
        path="/about"
        element={
          <PublicOrAppRoute>
            <About />
          </PublicOrAppRoute>
        }
      />
      <Route
        path="/contact"
        element={
          <PublicOrAppRoute>
            <Contact />
          </PublicOrAppRoute>
        }
      />
      <Route
        path="/help"
        element={
          <PublicOrAppRoute>
            <Help />
          </PublicOrAppRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <SkillSwapProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppRoutes />
        </BrowserRouter>
      </SkillSwapProvider>
    </ThemeProvider>
  );
}
