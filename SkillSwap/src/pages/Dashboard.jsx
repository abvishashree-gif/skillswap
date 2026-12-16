import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import StudentAvatar from '../components/StudentAvatar';
import { useSkillSwap } from '../context/SkillSwapContext';
import { SKILL_CATEGORIES } from '../data/sampleData';

export default function Dashboard() {
  const {
    currentStudent,
    dashboardStats,
    peerTeachSkills,
    requests,
    sessions,
  } = useSkillSwap();
  const navigate = useNavigate();

  const totalSkillsAdded = dashboardStats.totalSkillsAdded ?? 0;
  const totalRequests =
    (dashboardStats.totalSentRequests ?? 0) +
    (dashboardStats.totalReceivedRequests ?? 0);
  const acceptedRequests = dashboardStats.acceptedRequests ?? 0;
  const pendingRequests = dashboardStats.pendingRequests ?? 0;
  const upcomingCount = dashboardStats.upcomingSessions ?? 0;
  const completedSessions = dashboardStats.completedSessions ?? 0;

  const myTopSkills = [
    ...(currentStudent?.teachSkills || []).map((s) => ({ ...s, role: 'Can Teach' })),
    ...(currentStudent?.learnSkills || []).map((s) => ({ ...s, role: 'Want to Learn' })),
  ].slice(0, 4);

  const categoryStats = SKILL_CATEGORIES.map((category) => ({
    name: category,
    count: peerTeachSkills.filter(
      (item) => item.category?.toLowerCase() === category.toLowerCase()
    ).length,
  }));

  const recentRequests = requests.slice(0, 3);
  const upcomingSessions = sessions
    .filter((s) => s.status === 'Upcoming')
    .slice(0, 3);
  const recentActivities = dashboardStats.recentActivities || [];

  return (
    <div>
      {/* Welcome Banner */}
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <h1>Welcome back, Student!</h1>
          <p>
            Signed in as <strong>{currentStudent?.fullName}</strong> (
            {currentStudent?.department}, {currentStudent?.yearOfStudy}). Explore peer
            skills, manage active swap requests, and track your learning sessions.
          </p>
        </div>
        <div className="dashboard-welcome-actions">
          <Link to="/search-skills" className="btn btn-welcome-light">
            <Search size={17} />
            Explore Skills
          </Link>
          <Link to="/manage-skills" className="btn btn-welcome-ghost">
            <Plus size={17} />
            Add Skill
          </Link>
        </div>
      </section>

      {/* Statistics Cards (live from MongoDB /api/dashboard) */}
      <section className="stats-grid" aria-label="Platform statistics">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Skills Added</div>
            <div className="stat-value">{totalSkillsAdded}</div>
            <div className="stat-hint">
              {currentStudent?.teachSkills?.length || 0} Teach &bull;{' '}
              {currentStudent?.learnSkills?.length || 0} Learn
            </div>
          </div>
          <div className="stat-icon-box stat-icon-blue">
            <Sparkles size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Exchange Requests</div>
            <div className="stat-value">{totalRequests}</div>
            <div className="stat-hint">
              {dashboardStats.totalSentRequests ?? 0} Sent &bull;{' '}
              {dashboardStats.totalReceivedRequests ?? 0} Received
            </div>
          </div>
          <div className="stat-icon-box stat-icon-orange">
            <ArrowLeftRight size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Accepted Requests</div>
            <div className="stat-value">{acceptedRequests}</div>
            <div className="stat-hint">{pendingRequests} pending review</div>
          </div>
          <div className="stat-icon-box stat-icon-green">
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Completed Sessions</div>
            <div className="stat-value">{completedSessions}</div>
            <div className="stat-hint">{upcomingCount} upcoming scheduled</div>
          </div>
          <div className="stat-icon-box stat-icon-purple">
            <CalendarClock size={24} />
          </div>
        </div>
      </section>

      {/* Main Dashboard Columns */}
      <div className="dashboard-grid">
        <div className="dashboard-col">
          {/* My Skills */}
          <section className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <Sparkles size={19} color="#2563EB" />
                My Skills
              </h2>
              <Link to="/manage-skills" className="section-view-link">
                Manage Skills <ArrowRight size={15} />
              </Link>
            </div>

            {myTopSkills.length === 0 ? (
              <div className="empty-state">
                <h4>No skills added yet</h4>
                <p>Head over to Manage Skills to add what you can teach or want to learn.</p>
              </div>
            ) : (
              <div className="dashboard-skills-list">
                {myTopSkills.map((skill) => (
                  <div className="mini-skill-card" key={skill.id}>
                    <div className="mini-skill-top">
                      <span className="mini-skill-name">{skill.name}</span>
                      <span
                        className={`badge ${
                          skill.role === 'Can Teach' ? 'badge-accepted' : 'badge-pending'
                        }`}
                      >
                        {skill.role}
                      </span>
                    </div>
                    <div className="mini-skill-cat">
                      {skill.category} &bull; {skill.level}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recommended Learning Categories */}
          <section className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <Compass size={19} color="#7C3AED" />
                Recommended Learning Categories
              </h2>
              <Link to="/search-skills" className="section-view-link">
                Browse All <ArrowRight size={15} />
              </Link>
            </div>

            <div className="category-grid">
              {categoryStats.map((cat) => (
                <button
                  type="button"
                  key={cat.name}
                  className="category-tile"
                  onClick={() =>
                    navigate(`/search-skills?category=${encodeURIComponent(cat.name)}`)
                  }
                >
                  <div>
                    <div className="category-tile-title">{cat.name}</div>
                    <div className="category-tile-sub">
                      {cat.count} peer {cat.count === 1 ? 'skill' : 'skills'} available
                    </div>
                  </div>
                  <ArrowRight size={16} color="#2563EB" />
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="dashboard-col">
          {/* Recent Exchange Requests */}
          <section className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <ArrowLeftRight size={19} color="#F59E0B" />
                Recent Exchange Requests
              </h2>
              <Link to="/exchange-requests" className="section-view-link">
                View All <ArrowRight size={15} />
              </Link>
            </div>

            {recentRequests.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: '#64748B' }}>
                No exchange requests yet. Search skills to connect with peers!
              </p>
            ) : (
              <div className="compact-list">
                {recentRequests.map((req) => {
                  const statusClass =
                    req.status === 'Accepted'
                      ? 'badge-accepted'
                      : req.status === 'Rejected' || req.status === 'Cancelled'
                      ? 'badge-rejected'
                      : 'badge-pending';
                  return (
                    <div className="compact-item" key={req.id}>
                      <div className="compact-item-left">
                        <StudentAvatar
                          name={req.studentName}
                          bg={req.avatarBg}
                          size={38}
                        />
                        <div>
                          <div className="compact-item-title">{req.studentName}</div>
                          <div className="compact-item-sub">
                            {req.skillTheyTeach} &harr; {req.skillTheyWant}
                          </div>
                        </div>
                      </div>
                      <span className={`badge ${statusClass}`}>{req.status}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Upcoming Learning Sessions */}
          <section className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <CalendarClock size={19} color="#16A34A" />
                Upcoming Learning Sessions
              </h2>
              <Link to="/learning-sessions" className="section-view-link">
                Schedule <ArrowRight size={15} />
              </Link>
            </div>

            {upcomingSessions.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: '#64748B' }}>
                No upcoming sessions scheduled yet.
              </p>
            ) : (
              <div className="compact-list">
                {upcomingSessions.map((ses) => (
                  <div className="compact-item" key={ses.id}>
                    <div className="compact-item-left">
                      <StudentAvatar name={ses.studentName} bg="#172554" size={38} />
                      <div>
                        <div className="compact-item-title">{ses.skillName}</div>
                        <div className="compact-item-sub">
                          with {ses.studentName} &bull; {ses.date} at {ses.time}
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-upcoming">Upcoming</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Activities */}
          <section className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <Activity size={19} color="#7C3AED" />
                Recent Activities
              </h2>
            </div>

            {recentActivities.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: '#64748B' }}>
                Your recent skill, request, and session activity will appear here.
              </p>
            ) : (
              <div className="activity-list">
                {recentActivities.slice(0, 6).map((act, idx) => (
                  <div className="activity-row" key={`${act.type}-${idx}`}>
                    <span
                      className={`activity-dot ${
                        act.type === 'SESSION'
                          ? 'purple'
                          : act.type === 'SKILL'
                          ? 'green'
                          : ''
                      }`}
                    />
                    <div>
                      <div className="activity-text">{act.description}</div>
                      <div className="activity-time">
                        {act.timestamp ? String(act.timestamp).slice(0, 10) : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
