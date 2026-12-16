import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import { AuthEducationIllustration } from '../components/Illustrations';
import Footer from '../components/Footer';
import { useSkillSwap } from '../context/SkillSwapContext';
import ThemeToggle from '../components/ThemeToggle';
import { authApi, extractApiError } from '../services/api';

export default function Login() {
  const { login, globalError } = useSkillSwap();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Please enter a valid student email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }
    navigate(result.role === 'admin' ? '/admin' : '/dashboard');
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetError('');

    if (!resetEmail.trim()) {
      setResetError('Student email is required.');
      return;
    }
    if (newPassword.length < 6) {
      setResetError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setResetSubmitting(true);
    try {
      await authApi.resetPassword({
        email: resetEmail,
        password: newPassword,
        confirmPassword,
      });
      setResetSent(true);
      setPassword('');
    } catch (error) {
      setResetError(extractApiError(error, 'Password reset failed.'));
    } finally {
      setResetSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <Link to="/login" className="auth-brand">
          <div className="brand-icon">
            <BookOpenCheck size={22} />
          </div>
          <span>SkillSwap</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="auth-container">
        <div className="auth-card">
          <div className="auth-visual-panel">
            <div>
              <div className="auth-visual-badge">
                <Sparkles size={15} />
                Campus Peer-to-Peer Learning
              </div>
              <h2>Learn faster by sharing what you already know.</h2>
              <p>
                Connect with verified classmates across departments, swap technical and
                creative skills, and schedule structured peer sessions.
              </p>
            </div>

            <div className="auth-illustration-wrap">
              <AuthEducationIllustration />
            </div>

            <div className="auth-highlights">
              <div className="auth-highlight-item">
                <CheckCircle2 size={17} color="#4ADE80" />
                <span>Exchange coding, design, and analytics skills for free</span>
              </div>
              <div className="auth-highlight-item">
                <CheckCircle2 size={17} color="#4ADE80" />
                <span>Track requests, scheduled sessions, and peer feedback</span>
              </div>
            </div>
          </div>

          <div className="auth-form-panel">
            <div className="auth-form-header">
              <h1>Welcome Back</h1>
              <p>Sign in to your SkillSwap student account to continue.</p>
            </div>

            {(authError || globalError) && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{authError || globalError}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="login-email">
                  Email Address
                </label>
                <div className="search-input-wrap">
                  <Mail size={17} />
                  <input
                    id="login-email"
                    type="email"
                    className={`form-control ${errors.email ? 'has-error' : ''}`}
                    placeholder="student@skillswap.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <div className="search-input-wrap">
                  <Lock size={17} />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control password-control ${errors.password ? 'has-error' : ''}`}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <div className="auth-row-between">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember Me
                </label>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setResetSent(false);
                    setResetError('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setResetEmail(email);
                    setShowForgotModal(true);
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="btn btn-primary auth-submit-btn"
                disabled={submitting}
              >
                {submitting ? 'Signing in...' : 'Login'}
              </button>
            </form>

            <p className="auth-switch-text">
              New to SkillSwap?{' '}
              <Link to="/register" className="text-link">
                Create New Account
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer showLinks={false} />

      {showForgotModal && (
        <div className="modal-backdrop" onClick={() => setShowForgotModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Reset Student Password</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>
            {resetSent ? (
              <div>
                <div className="alert alert-success">
                  <CheckCircle2 size={18} />
                  <span>
                    Password for <strong>{resetEmail}</strong> has been reset successfully.
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowForgotModal(false)}
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form className="auth-form" onSubmit={handleForgotSubmit}>
                <p style={{ fontSize: '0.92rem', color: '#475569' }}>
                  Enter your registered email and choose a new password.
                </p>
                <div className="form-group">
                  <label className="form-label" htmlFor="reset-email">
                    Student Email
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    className="form-control"
                    placeholder="student@skillswap.edu"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reset-new-password">
                    New Password
                  </label>
                  <div className="password-input-wrap">
                    <input
                      id="reset-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      className="form-control password-control"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowNewPassword((visible) => !visible)}
                      aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                      aria-pressed={showNewPassword}
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reset-confirm-password">
                    Confirm New Password
                  </label>
                  <div className="password-input-wrap">
                    <input
                      id="reset-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      className="form-control password-control"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirmPassword((visible) => !visible)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      aria-pressed={showConfirmPassword}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                {resetError && (
                  <div className="alert alert-error" role="alert">
                    <AlertCircle size={18} />
                    <span>{resetError}</span>
                  </div>
                )}
                <button type="submit" className="btn btn-primary">
                  {resetSubmitting ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
