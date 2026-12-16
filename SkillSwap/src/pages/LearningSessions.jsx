import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CalendarClock, CheckCircle2, Plus } from 'lucide-react';
import SessionCard from '../components/SessionCard';
import { useSkillSwap } from '../context/SkillSwapContext';
import { extractApiError } from '../services/api';

export default function LearningSessions() {
  const {
    acceptedRequests,
    sessions,
    scheduleSession,
    updateSession,
    updateSessionStatus,
  } = useSkillSwap();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Deduplicate accepted exchange partners from MongoDB accepted requests
  const acceptedPartners = useMemo(() => {
    const map = new Map();
    for (const req of acceptedRequests) {
      if (!map.has(req.studentId)) {
        map.set(req.studentId, {
          id: req.studentId,
          fullName: req.studentName,
          department: req.department,
          skills: [req.skillTheyTeach, req.skillTheyWant].filter(Boolean),
        });
      } else {
        const existing = map.get(req.studentId);
        existing.skills = Array.from(
          new Set([...existing.skills, req.skillTheyTeach, req.skillTheyWant].filter(Boolean))
        );
      }
    }
    return Array.from(map.values());
  }, [acceptedRequests]);

  const [studentId, setStudentId] = useState(
    searchParams.get('studentId') || acceptedPartners[0]?.id || ''
  );
  const [skillName, setSkillName] = useState(searchParams.get('skill') || '');
  const [date, setDate] = useState('2026-12-20');
  const [time, setTime] = useState('16:00');
  const [description, setDescription] = useState('');
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState('upcoming');
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  useEffect(() => {
    if (!studentId && acceptedPartners.length > 0) {
      setStudentId(acceptedPartners[0].id);
    }
  }, [acceptedPartners, studentId]);

  const selectedPartner = useMemo(
    () => acceptedPartners.find((p) => p.id === studentId),
    [acceptedPartners, studentId]
  );

  const availableSkills = useMemo(() => {
    const partnerSkills = selectedPartner?.skills || [];
    const extras = [
      'Python',
      'Java',
      'React.js',
      'Web Development',
      'Photoshop',
      'Graphic Design',
      'UI/UX Design',
      'Data Analytics',
    ];
    return Array.from(new Set([...partnerSkills, ...extras]));
  }, [selectedPartner]);

  useEffect(() => {
    if (!skillName && availableSkills.length > 0) {
      setSkillName(availableSkills[0]);
    }
  }, [availableSkills, skillName]);

  const upcomingSessions = sessions.filter((s) => s.status === 'Upcoming');
  const completedSessions = sessions.filter((s) => s.status === 'Completed');
  const historySessions = sessions.filter(
    (s) => s.status === 'Completed' || s.status === 'Cancelled'
  );

  const visibleSessions =
    activeTab === 'upcoming'
      ? upcomingSessions
      : activeTab === 'completed'
      ? completedSessions
      : historySessions;

  const validate = () => {
    const next = {};
    if (!studentId) next.studentId = 'Please select an accepted exchange partner.';
    if (!skillName) next.skillName = 'Please select a skill.';
    if (!date) next.date = 'Please choose a session date.';
    if (!time) next.time = 'Please choose a session time.';
    if (!description.trim() || description.trim().length < 5) {
      next.description = 'Add a short session agenda (at least 5 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    setErrorBanner('');
    setBanner('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (editingSessionId) {
        await updateSession(editingSessionId, {
          studentId,
          skillName,
          date,
          time,
          description,
        });
        setBanner('Learning session updated in MongoDB!');
        setEditingSessionId(null);
      } else {
        await scheduleSession({
          studentId,
          skillName,
          date,
          time,
          description,
        });
        setBanner('Learning session scheduled successfully!');
      }
      setDescription('');
      setActiveTab('upcoming');
      setTimeout(() => setBanner(''), 3500);
    } catch (error) {
      setErrorBanner(extractApiError(error, 'Could not save learning session.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSession = (ses) => {
    setEditingSessionId(ses.id);
    setStudentId(ses.studentId);
    setSkillName(ses.skillName);
    setDate(ses.date);
    setTime(ses.time);
    setDescription(ses.description);
    setErrors({});
    setErrorBanner('');
  };

  const handleMarkCompleted = async (id) => {
    setErrorBanner('');
    try {
      await updateSessionStatus(id, 'Completed');
      setBanner('Session marked as Completed! You can now submit feedback.');
      setTimeout(() => setBanner(''), 3500);
    } catch (error) {
      setErrorBanner(extractApiError(error, 'Could not mark session completed.'));
    }
  };

  const handleCancelSession = async (id) => {
    setErrorBanner('');
    try {
      await updateSessionStatus(id, 'Cancelled');
      setBanner('Session cancelled.');
      setTimeout(() => setBanner(''), 3500);
    } catch (error) {
      setErrorBanner(extractApiError(error, 'Could not cancel session.'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Learning Sessions</h1>
          <p className="page-subtitle">
            Schedule 1-on-1 skill swap sessions with accepted exchange partners and track
            session history.
          </p>
        </div>
      </div>

      {banner && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{banner}</span>
        </div>
      )}

      {errorBanner && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{errorBanner}</span>
        </div>
      )}

      <div className="manage-skills-layout">
        {/* Schedule Session Form */}
        <section className="card">
          <h2 className="section-card-title" style={{ marginBottom: '18px' }}>
            <Plus size={19} color="#2563EB" />
            {editingSessionId ? 'Update Session' : 'Schedule Session'}
          </h2>

          {acceptedPartners.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 16px' }}>
              <h4>No accepted exchange partners yet</h4>
              <p style={{ marginBottom: '14px' }}>
                Send or accept a skill exchange request first before scheduling a session.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/exchange-requests')}
              >
                Go to Exchange Requests
              </button>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSchedule} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="session-student">
                  Select Accepted Partner
                </label>
                <select
                  id="session-student"
                  className={`form-control ${errors.studentId ? 'has-error' : ''}`}
                  value={studentId}
                  disabled={Boolean(editingSessionId)}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setStudentId(nextId);
                    const partner = acceptedPartners.find((p) => p.id === nextId);
                    if (partner?.skills[0]) {
                      setSkillName(partner.skills[0]);
                    }
                  }}
                >
                  {acceptedPartners.map((stu) => (
                    <option key={stu.id} value={stu.id}>
                      {stu.fullName} ({stu.department})
                    </option>
                  ))}
                </select>
                {errors.studentId && (
                  <span className="form-error">{errors.studentId}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="session-skill">
                  Select Skill
                </label>
                <select
                  id="session-skill"
                  className={`form-control ${errors.skillName ? 'has-error' : ''}`}
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                >
                  {availableSkills.map((sk) => (
                    <option key={sk} value={sk}>
                      {sk}
                    </option>
                  ))}
                </select>
                {errors.skillName && (
                  <span className="form-error">{errors.skillName}</span>
                )}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="session-date">
                    Select Date
                  </label>
                  <input
                    id="session-date"
                    type="date"
                    className={`form-control ${errors.date ? 'has-error' : ''}`}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                  {errors.date && <span className="form-error">{errors.date}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="session-time">
                    Select Time
                  </label>
                  <input
                    id="session-time"
                    type="time"
                    className={`form-control ${errors.time ? 'has-error' : ''}`}
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                  {errors.time && <span className="form-error">{errors.time}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="session-desc">
                  Session Description
                </label>
                <textarea
                  id="session-desc"
                  className={`form-control ${errors.description ? 'has-error' : ''}`}
                  placeholder="Outline topics, goals, or study room / meeting link..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                {errors.description && (
                  <span className="form-error">{errors.description}</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={submitting}
                >
                  {submitting
                    ? 'Saving...'
                    : editingSessionId
                    ? 'Update Session'
                    : 'Schedule Session'}
                </button>
                {editingSessionId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingSessionId(null);
                      setDescription('');
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </section>

        {/* Sessions Tabs & Cards */}
        <div>
          <div className="tabs-bar" role="tablist">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
              onClick={() => setActiveTab('upcoming')}
            >
              Upcoming Sessions{' '}
              <span className="tab-count">{upcomingSessions.length}</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
              onClick={() => setActiveTab('completed')}
            >
              Completed Sessions{' '}
              <span className="tab-count">{completedSessions.length}</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              Session History <span className="tab-count">{historySessions.length}</span>
            </button>
          </div>

          {visibleSessions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <CalendarClock size={24} />
              </div>
              <h4>No sessions in this view</h4>
              <p>Use the Schedule Session form to book a peer learning session.</p>
            </div>
          ) : (
            <div className="cards-grid-2">
              {visibleSessions.map((ses) => (
                <SessionCard
                  key={ses.id}
                  session={ses}
                  onMarkCompleted={handleMarkCompleted}
                  onCancelSession={handleCancelSession}
                  onEditSession={handleEditSession}
                  onGiveFeedback={(item) =>
                    navigate(
                      `/feedback?studentId=${encodeURIComponent(
                        item.studentId
                      )}&sessionId=${encodeURIComponent(item.id)}`
                    )
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
