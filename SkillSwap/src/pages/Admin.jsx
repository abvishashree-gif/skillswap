import React, { useEffect, useState } from 'react';
import { Activity, BookOpen, MessageSquare, ShieldCheck, Users } from 'lucide-react';
import { adminApi, extractApiError } from '../services/api';

const TABS = ['Students', 'Skills', 'Requests'];

export default function Admin() {
  const [overview, setOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [skills, setSkills] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('Students');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadData = async (studentQuery = '') => {
    setLoading(true);
    setError('');
    try {
      const [stats, studentRows, skillRows, requestRows] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getStudents(studentQuery),
        adminApi.getSkills(),
        adminApi.getRequests(),
      ]);
      setOverview(stats);
      setStudents(studentRows);
      setSkills(skillRows);
      setRequests(requestRows);
    } catch (requestError) {
      setError(extractApiError(requestError, 'The admin workspace could not be loaded.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    loadData(query.trim());
  };

  const toggleStudent = async (student) => {
    setBusyId(student.id);
    setError('');
    try {
      await adminApi.setStudentStatus(student.id, !student.isActive);
      setStudents((current) => current.map((item) =>
        item.id === student.id ? { ...item, isActive: !item.isActive } : item
      ));
      setOverview((current) => current && ({
        ...current,
        activeStudents: current.activeStudents + (student.isActive ? -1 : 1),
      }));
    } catch (requestError) {
      setError(extractApiError(requestError, 'Student status could not be updated.'));
    } finally {
      setBusyId('');
    }
  };

  const removeSkill = async (skillId) => {
    setBusyId(skillId);
    setError('');
    try {
      await adminApi.deleteSkill(skillId);
      setSkills((current) => current.filter((skill) => skill.id !== skillId));
      setOverview((current) => current && ({ ...current, totalSkills: current.totalSkills - 1 }));
    } catch (requestError) {
      setError(extractApiError(requestError, 'Skill could not be removed.'));
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="admin-page">
      <div className="page-header">
        <div>
          <span className="admin-eyebrow"><ShieldCheck size={15} /> ADMINISTRATION</span>
          <h1 className="page-title">Platform overview</h1>
          <p className="page-subtitle">Manage the SkillSwap community and keep exchanges healthy.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="admin-stat-grid">
        {[
          { label: 'Students', value: overview?.totalStudents ?? '—', hint: `${overview?.activeStudents ?? 0} active`, icon: Users },
          { label: 'Skill listings', value: overview?.totalSkills ?? '—', hint: 'Across the community', icon: BookOpen },
          { label: 'Exchanges', value: overview?.totalRequests ?? '—', hint: 'Requests created', icon: Activity },
          { label: 'Messages', value: overview?.totalMessages ?? '—', hint: 'Peer conversations', icon: MessageSquare },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <article className="admin-stat-card" key={stat.label}>
              <span className="admin-stat-icon"><Icon size={19} /></span>
              <span className="admin-stat-label">{stat.label}</span>
              <strong>{stat.value}</strong>
              <small>{stat.hint}</small>
            </article>
          );
        })}
      </div>

      <section className="card admin-workspace">
        <div className="admin-workspace-top">
          <div>
            <h2>Community management</h2>
            <p>Review accounts, public skill listings, and exchange activity.</p>
          </div>
          {activeTab === 'Students' && (
            <form className="admin-search" onSubmit={handleSearch}>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search students"
                aria-label="Search students"
              />
              <button className="btn btn-primary btn-sm" type="submit">Search</button>
            </form>
          )}
        </div>
        <div className="tabs-bar admin-tabs" role="tablist" aria-label="Admin data">
          {TABS.map((tab) => (
            <button
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              key={tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              <span className="tab-count">
                {tab === 'Students' ? students.length : tab === 'Skills' ? skills.length : requests.length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty-state"><p>Loading platform data…</p></div>
        ) : activeTab === 'Students' ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Student</th><th>Department</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td><strong>{student.fullName}</strong><small>{student.email}</small></td>
                    <td>{student.department}</td>
                    <td>{String(student.createdAt || '').slice(0, 10)}</td>
                    <td><span className={`admin-status ${student.isActive ? 'active' : 'inactive'}`}>{student.isActive ? 'Active' : 'Paused'}</span></td>
                    <td>
                      <button className="btn btn-outline btn-sm" type="button" disabled={busyId === student.id} onClick={() => toggleStudent(student)}>
                        {student.isActive ? 'Pause' : 'Restore'}
                      </button>
                    </td>
                  </tr>
                ))}
                {students.length === 0 && <tr><td colSpan="5">No students match that search.</td></tr>}
              </tbody>
            </table>
          </div>
        ) : activeTab === 'Skills' ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Skill</th><th>Owner</th><th>Category</th><th>Type</th><th>Action</th></tr></thead>
              <tbody>
                {skills.map((skill) => (
                  <tr key={skill.id}>
                    <td><strong>{skill.skillName}</strong><small>{skill.skillLevel}</small></td>
                    <td>{skill.studentName}<small>{skill.studentEmail}</small></td>
                    <td>{skill.skillCategory}</td>
                    <td><span className="badge badge-purple">{skill.skillType}</span></td>
                    <td><button className="btn btn-danger-outline btn-sm" type="button" disabled={busyId === skill.id} onClick={() => removeSkill(skill.id)}>Remove</button></td>
                  </tr>
                ))}
                {skills.length === 0 && <tr><td colSpan="5">No skill listings yet.</td></tr>}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>From</th><th>Exchange</th><th>To</th><th>Status</th><th>Created</th></tr></thead>
              <tbody>
                {requests.map((item) => (
                  <tr key={item.id}>
                    <td>{item.senderName}</td>
                    <td><strong>{item.skillOffered}</strong><small>for {item.skillRequested}</small></td>
                    <td>{item.receiverName}</td>
                    <td><span className={`badge ${item.requestStatus === 'ACCEPTED' ? 'badge-accepted' : item.requestStatus === 'PENDING' ? 'badge-pending' : 'badge-navy'}`}>{item.requestStatus}</span></td>
                    <td>{String(item.requestDate || '').slice(0, 10)}</td>
                  </tr>
                ))}
                {requests.length === 0 && <tr><td colSpan="5">No exchange requests yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
