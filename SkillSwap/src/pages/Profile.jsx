import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Edit3,
  GraduationCap,
  IdCard,
  Mail,
  Plus,
  Sparkles,
} from 'lucide-react';
import StudentAvatar from '../components/StudentAvatar';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../data/sampleData';
import { useSkillSwap } from '../context/SkillSwapContext';
import { extractApiError } from '../services/api';

export default function Profile() {
  const { currentStudent, updateProfile } = useSkillSwap();
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [form, setForm] = useState({
    fullName: currentStudent?.fullName || '',
    department: currentStudent?.department || '',
    yearOfStudy: currentStudent?.yearOfStudy || '',
    email: currentStudent?.email || '',
    bio: currentStudent?.bio || '',
  });
  const [errors, setErrors] = useState({});

  if (!currentStudent) return null;

  const openEditModal = () => {
    setForm({
      fullName: currentStudent.fullName,
      department: currentStudent.department,
      yearOfStudy: currentStudent.yearOfStudy,
      email: currentStudent.email,
      bio: currentStudent.bio || '',
    });
    setErrors({});
    setSubmitError('');
    setIsEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Valid email is required.';
    }
    if (!form.bio.trim()) next.bio = 'Please write a short bio.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSaving(true);
    setSubmitError('');
    try {
      await updateProfile(form);
      setIsEditing(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (error) {
      setSubmitError(extractApiError(error, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">
            Manage your student identity, bio, and view your teaching &amp; learning skills.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={openEditModal}>
            <Edit3 size={16} />
            Edit Profile
          </button>
          <Link to="/manage-skills" className="btn btn-primary">
            <Plus size={16} />
            Manage Skills
          </Link>
        </div>
      </div>

      {savedNotice && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>Your profile details have been saved to MongoDB.</span>
        </div>
      )}

      {/* Hero Card */}
      <section className="profile-hero-card">
        <div className="profile-cover" />
        <div className="profile-hero-body">
          <div className="profile-identity">
            <div className="profile-avatar-ring">
              <StudentAvatar
                name={currentStudent.fullName}
                bg={currentStudent.avatarBg}
                size={88}
              />
            </div>
            <div className="profile-name-block">
              <h2>{currentStudent.fullName}</h2>
              <p style={{ color: '#475569', fontSize: '0.94rem' }}>
                {currentStudent.department} &bull; {currentStudent.yearOfStudy}
              </p>
              <div className="profile-meta-pills">
                <span className="badge badge-navy">ID: {currentStudent.studentId}</span>
                <span className="badge badge-accepted">
                  {currentStudent.teachSkills?.length || 0} Skills I Can Teach
                </span>
                <span className="badge badge-purple">
                  {currentStudent.learnSkills?.length || 0} Skills I Want to Learn
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="profile-details-grid">
        <section className="card">
          <h3 className="section-card-title" style={{ marginBottom: '18px' }}>
            Student Information
          </h3>
          <div className="info-list">
            <div className="info-row">
              <div className="info-row-icon">
                <IdCard size={18} />
              </div>
              <div>
                <div className="info-row-label">Student ID</div>
                <div className="info-row-value">{currentStudent.studentId}</div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-row-icon">
                <GraduationCap size={18} />
              </div>
              <div>
                <div className="info-row-label">Department &amp; Year</div>
                <div className="info-row-value">
                  {currentStudent.department} &bull; {currentStudent.yearOfStudy}
                </div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-row-icon">
                <Mail size={18} />
              </div>
              <div>
                <div className="info-row-label">Email Address</div>
                <div className="info-row-value">{currentStudent.email}</div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-row-icon">
                <BookOpen size={18} />
              </div>
              <div>
                <div className="info-row-label">Short Bio</div>
                <div
                  className="info-row-value"
                  style={{ fontWeight: 400, color: '#475569' }}
                >
                  {currentStudent.bio || 'No bio added yet. Click Edit Profile to add one.'}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="dashboard-col">
          <section className="card">
            <div className="section-card-header">
              <h3 className="section-card-title">
                <BadgeCheck size={19} color="#16A34A" />
                Skills I Can Teach
              </h3>
              <Link to="/manage-skills" className="section-view-link">
                Add / Edit
              </Link>
            </div>

            {!currentStudent.teachSkills?.length ? (
              <p style={{ color: '#64748B', fontSize: '0.92rem' }}>
                No teaching skills added yet. Visit Manage Skills to add your strengths.
              </p>
            ) : (
              <div className="dashboard-skills-list">
                {currentStudent.teachSkills.map((skill) => (
                  <div className="mini-skill-card" key={skill.id}>
                    <div className="mini-skill-top">
                      <span className="mini-skill-name">{skill.name}</span>
                      <span className="badge badge-blue">{skill.level}</span>
                    </div>
                    <div className="mini-skill-cat">{skill.category}</div>
                    <p style={{ fontSize: '0.84rem', color: '#475569' }}>
                      {skill.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="section-card-header">
              <h3 className="section-card-title">
                <Sparkles size={19} color="#7C3AED" />
                Skills I Want to Learn
              </h3>
              <Link to="/manage-skills" className="section-view-link">
                Add / Edit
              </Link>
            </div>

            {!currentStudent.learnSkills?.length ? (
              <p style={{ color: '#64748B', fontSize: '0.92rem' }}>
                No learning goals added yet.
              </p>
            ) : (
              <div className="dashboard-skills-list">
                {currentStudent.learnSkills.map((skill) => (
                  <div className="mini-skill-card" key={skill.id}>
                    <div className="mini-skill-top">
                      <span className="mini-skill-name">{skill.name}</span>
                      <span className="badge badge-purple">{skill.level}</span>
                    </div>
                    <div className="mini-skill-cat">{skill.category}</div>
                    <p style={{ fontSize: '0.84rem', color: '#475569' }}>
                      {skill.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {isEditing && (
        <div className="modal-backdrop" onClick={() => setIsEditing(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-label="Edit Student Profile"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Edit Student Profile</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsEditing(false)}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {submitError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{submitError}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-fullname">
                  Full Name
                </label>
                <input
                  id="edit-fullname"
                  type="text"
                  className={`form-control ${errors.fullName ? 'has-error' : ''}`}
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="edit-dept">
                    Department
                  </label>
                  <select
                    id="edit-dept"
                    className="form-control"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="edit-year">
                    Year of Study
                  </label>
                  <select
                    id="edit-year"
                    className="form-control"
                    value={form.yearOfStudy}
                    onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
                  >
                    {YEARS_OF_STUDY.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-email">
                  Email Address
                </label>
                <input
                  id="edit-email"
                  type="email"
                  className={`form-control ${errors.email ? 'has-error' : ''}`}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-bio">
                  Short Bio
                </label>
                <textarea
                  id="edit-bio"
                  className={`form-control ${errors.bio ? 'has-error' : ''}`}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
                {errors.bio && <span className="form-error">{errors.bio}</span>}
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
