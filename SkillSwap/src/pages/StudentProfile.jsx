import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  GraduationCap,
  IdCard,
  Mail,
  Send,
  Sparkles,
  Star,
} from 'lucide-react';
import StudentAvatar from '../components/StudentAvatar';
import { useSkillSwap } from '../context/SkillSwapContext';
import { extractApiError } from '../services/api';

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentStudent, getStudentDetails, sendExchangeRequest } = useSkillSwap();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [requestSkill, setRequestSkill] = useState(null);
  const [offeredSkill, setOfferedSkill] = useState(
    currentStudent?.teachSkills?.[0]?.name || 'React.js'
  );
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [modalError, setModalError] = useState('');
  const [sentNotice, setSentNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');

    getStudentDetails(id)
      .then((data) => {
        if (active) setStudent(data);
      })
      .catch((error) => {
        if (active) setLoadError(extractApiError(error, 'Could not load student profile.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '44px' }}>
        <p style={{ color: '#475569' }}>Loading student profile from MongoDB...</p>
      </div>
    );
  }

  if (loadError || !student) {
    return (
      <div className="empty-state">
        <h4>{loadError || 'Student profile not found'}</h4>
        <p>The requested student profile could not be loaded.</p>
        <button
          type="button"
          className="btn btn-primary"
          style={{ marginTop: '16px' }}
          onClick={() => navigate('/search-skills')}
        >
          Back to Search Skills
        </button>
      </div>
    );
  }

  const myTeachable =
    currentStudent?.teachSkills?.length > 0
      ? currentStudent.teachSkills.map((s) => s.name)
      : ['Python', 'React.js', 'Web Development'];

  const avgRating =
    student.feedback?.length > 0
      ? (
          student.feedback.reduce((sum, fb) => sum + fb.rating, 0) /
          student.feedback.length
        ).toFixed(1)
      : null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!requestSkill) return;

    setSending(true);
    setModalError('');
    try {
      await sendExchangeRequest({
        receiverStudentId: student.id,
        wantedSkillName: requestSkill.name,
        offeredSkillName: offeredSkill,
        note,
      });
      setSentNotice(
        `Exchange request sent to ${student.fullName} for ${requestSkill.name}!`
      );
      setRequestSkill(null);
      setNote('');
    } catch (error) {
      setModalError(extractApiError(error, 'Could not send exchange request.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      {sentNotice && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{sentNotice}</span>
        </div>
      )}

      <section className="profile-hero-card">
        <div className="profile-cover" />
        <div className="profile-hero-body">
          <div className="profile-identity">
            <div className="profile-avatar-ring">
              <StudentAvatar name={student.fullName} bg={student.avatarBg} size={88} />
            </div>
            <div className="profile-name-block">
              <h2>{student.fullName}</h2>
              <p style={{ color: '#475569' }}>
                {student.department} &bull; {student.yearOfStudy}
              </p>
              <div className="profile-meta-pills">
                <span className="badge badge-navy">ID: {student.studentId}</span>
                {avgRating && (
                  <span className="badge badge-pending">
                    <Star size={12} fill="#D97706" color="#D97706" />
                    {avgRating} Peer Rating ({student.feedback.length})
                  </span>
                )}
                <span className="badge badge-accepted">
                  {student.teachSkills?.length || 0} Teachable Skills
                </span>
              </div>
            </div>
          </div>

          {student.teachSkills?.length > 0 && student.id !== currentStudent?.id && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setModalError('');
                setRequestSkill(student.teachSkills[0]);
              }}
            >
              <Send size={16} />
              Request Skill Exchange
            </button>
          )}
        </div>
      </section>

      <div className="profile-details-grid">
        <section className="card">
          <h3 className="section-card-title" style={{ marginBottom: '18px' }}>
            About {student.fullName}
          </h3>
          <div className="info-list">
            <div className="info-row">
              <div className="info-row-icon">
                <IdCard size={18} />
              </div>
              <div>
                <div className="info-row-label">Student ID</div>
                <div className="info-row-value">{student.studentId}</div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-row-icon">
                <GraduationCap size={18} />
              </div>
              <div>
                <div className="info-row-label">Academic Program</div>
                <div className="info-row-value">
                  {student.department} ({student.yearOfStudy})
                </div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-row-icon">
                <Mail size={18} />
              </div>
              <div>
                <div className="info-row-label">Campus Email</div>
                <div className="info-row-value">{student.email}</div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-row-icon">
                <Sparkles size={18} />
              </div>
              <div>
                <div className="info-row-label">Bio</div>
                <div
                  className="info-row-value"
                  style={{ fontWeight: 400, color: '#475569' }}
                >
                  {student.bio || 'No bio added yet.'}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="dashboard-col">
          <section className="card">
            <h3 className="section-card-title" style={{ marginBottom: '16px' }}>
              <BadgeCheck size={19} color="#16A34A" />
              Skills {student.fullName.split(' ')[0]} Can Teach
            </h3>
            {!student.teachSkills?.length ? (
              <p style={{ color: '#64748B', fontSize: '0.92rem' }}>
                No teachable skills listed yet.
              </p>
            ) : (
              <div className="dashboard-skills-list">
                {student.teachSkills.map((skill) => (
                  <div className="mini-skill-card" key={skill.id}>
                    <div className="mini-skill-top">
                      <span className="mini-skill-name">{skill.name}</span>
                      <span className="badge badge-blue">{skill.level}</span>
                    </div>
                    <div className="mini-skill-cat">{skill.category}</div>
                    <p style={{ fontSize: '0.84rem', color: '#475569' }}>
                      {skill.description}
                    </p>
                    {student.id !== currentStudent?.id && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ marginTop: '6px' }}
                        onClick={() => {
                          setModalError('');
                          setRequestSkill(skill);
                        }}
                      >
                        <Send size={14} />
                        Request {skill.name}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h3 className="section-card-title" style={{ marginBottom: '14px' }}>
              <Sparkles size={19} color="#7C3AED" />
              Skills {student.fullName.split(' ')[0]} Wants to Learn
            </h3>
            {!student.learnSkills?.length ? (
              <p style={{ color: '#64748B', fontSize: '0.92rem' }}>
                No learning interests listed yet.
              </p>
            ) : (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {student.learnSkills.map((sk) => (
                  <span className="badge badge-purple" key={sk.id}>
                    {sk.name} ({sk.level})
                  </span>
                ))}
              </div>
            )}
          </section>

          {student.feedback?.length > 0 && (
            <section className="card">
              <h3 className="section-card-title" style={{ marginBottom: '14px' }}>
                <Star size={19} color="#F59E0B" />
                Peer Reviews ({student.feedback.length})
              </h3>
              <div className="compact-list">
                {student.feedback.map((fb) => (
                  <div className="mini-skill-card" key={fb.id}>
                    <div className="mini-skill-top">
                      <span className="mini-skill-name">{fb.reviewerName}</span>
                      <span className="badge badge-pending">{fb.rating} / 5</span>
                    </div>
                    <p style={{ fontSize: '0.86rem', color: '#475569' }}>
                      "{fb.comment}"
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {requestSkill && (
        <div className="modal-backdrop" onClick={() => setRequestSkill(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-label="Request Skill Exchange"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Request Exchange with {student.fullName}</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setRequestSkill(null)}
              >
                &times;
              </button>
            </div>

            {modalError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{modalError}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSend}>
              <p style={{ fontSize: '0.92rem', color: '#475569' }}>
                Skill you want to learn: <strong>{requestSkill.name}</strong>
              </p>
              <div className="form-group">
                <label className="form-label" htmlFor="peer-offer-skill">
                  Skill you offer in exchange
                </label>
                <select
                  id="peer-offer-skill"
                  className="form-control"
                  value={offeredSkill}
                  onChange={(e) => setOfferedSkill(e.target.value)}
                >
                  {myTeachable.map((sk) => (
                    <option key={sk} value={sk}>
                      {sk}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="peer-note">
                  Message (Optional)
                </label>
                <textarea
                  id="peer-note"
                  className="form-control"
                  placeholder="Share your preferred schedule or learning goals..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setRequestSkill(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={sending}>
                  {sending ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
