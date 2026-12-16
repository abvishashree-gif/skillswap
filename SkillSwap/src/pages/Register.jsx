import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, BookOpenCheck, CheckCircle2, Eye, EyeOff, Sparkles } from 'lucide-react';
import { AuthEducationIllustration } from '../components/Illustrations';
import Footer from '../components/Footer';
import ThemeToggle from '../components/ThemeToggle';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../data/sampleData';
import { useSkillSwap } from '../context/SkillSwapContext';

export default function Register() {
  const { register } = useSkillSwap();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    studentId: '',
    email: '',
    department: '',
    yearOfStudy: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!form.studentId.trim()) {
      next.studentId = 'Student ID is required.';
    }
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.department) {
      next.department = 'Please select your department.';
    }
    if (!form.yearOfStudy) {
      next.yearOfStudy = 'Please select your year of study.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (!form.confirmPassword) {
      next.confirmPassword = 'Confirm password is required.';
    } else if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    const result = await register(form);
    setSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }
    navigate('/dashboard');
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
        <nav className="auth-topbar-links">
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/help">Help / FAQ</Link>
        </nav>
        <ThemeToggle />
      </header>

      <main className="auth-container">
        <div className="auth-card">
          <div className="auth-visual-panel">
            <div>
              <div className="auth-visual-badge">
                <Sparkles size={15} />
                Join the Campus Network
              </div>
              <h2>Build real skills with fellow students.</h2>
              <p>
                Create your SkillSwap student profile in under a minute. Showcase what
                you can teach and find peers ready to mentor you.
              </p>
            </div>

            <div className="auth-illustration-wrap">
              <AuthEducationIllustration />
            </div>

            <div className="auth-highlights">
              <div className="auth-highlight-item">
                <CheckCircle2 size={17} color="#4ADE80" />
                <span>Verified campus Student ID profiles</span>
              </div>
              <div className="auth-highlight-item">
                <CheckCircle2 size={17} color="#4ADE80" />
                <span>Collaborative 1-on-1 learning sessions &amp; reviews</span>
              </div>
            </div>
          </div>

          <div className="auth-form-panel">
            <div className="auth-form-header">
              <h1>Create Student Account</h1>
              <p>Register with your academic details to start swapping skills.</p>
            </div>

            {submitError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{submitError}</span>
              </div>
            )}

            <form className="form-grid" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className={`form-control ${errors.fullName ? 'has-error' : ''}`}
                  placeholder="e.g., Priya Sharma"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-student-id">
                  Student ID
                </label>
                <input
                  id="reg-student-id"
                  type="text"
                  className={`form-control ${errors.studentId ? 'has-error' : ''}`}
                  placeholder="e.g., SS-2026-1402"
                  value={form.studentId}
                  onChange={(e) => handleChange('studentId', e.target.value)}
                />
                {errors.studentId && (
                  <span className="form-error">{errors.studentId}</span>
                )}
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="reg-email">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className={`form-control ${errors.email ? 'has-error' : ''}`}
                  placeholder="name@skillswap.edu"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-dept">
                  Department
                </label>
                <select
                  id="reg-dept"
                  className={`form-control ${errors.department ? 'has-error' : ''}`}
                  value={form.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <span className="form-error">{errors.department}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-year">
                  Year of Study
                </label>
                <select
                  id="reg-year"
                  className={`form-control ${errors.yearOfStudy ? 'has-error' : ''}`}
                  value={form.yearOfStudy}
                  onChange={(e) => handleChange('yearOfStudy', e.target.value)}
                >
                  <option value="">Select Year</option>
                  {YEARS_OF_STUDY.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
                {errors.yearOfStudy && (
                  <span className="form-error">{errors.yearOfStudy}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-pass">
                  Password
                </label>
                <div className="password-input-wrap">
                  <input
                    id="reg-pass"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control password-control ${errors.password ? 'has-error' : ''}`}
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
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

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">
                  Confirm Password
                </label>
                <div className="password-input-wrap">
                  <input
                    id="reg-confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={`form-control password-control ${errors.confirmPassword ? 'has-error' : ''}`}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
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
                {errors.confirmPassword && (
                  <span className="form-error">{errors.confirmPassword}</span>
                )}
              </div>

              <div className="form-group full-width">
                <button
                  type="submit"
                  className="btn btn-primary auth-submit-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </button>
              </div>
            </form>

            <p className="auth-switch-text">
              Already have an account?{' '}
              <Link to="/login" className="text-link">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
