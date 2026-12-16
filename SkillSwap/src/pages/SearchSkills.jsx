import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, RotateCcw, Search, Send } from 'lucide-react';
import SkillCard from '../components/SkillCard';
import StudentAvatar from '../components/StudentAvatar';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/sampleData';
import { useSkillSwap } from '../context/SkillSwapContext';
import { extractApiError } from '../services/api';

export default function SearchSkills() {
  const { currentStudent, requests, searchSkills, sendExchangeRequest } = useSkillSwap();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All'
  );
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [skillTypeFilter, setSkillTypeFilter] = useState('TEACH');

  const [offerings, setOfferings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState('');

  // Exchange Request Modal State
  const [selectedOffering, setSelectedOffering] = useState(null);
  const [offeredSkill, setOfferedSkill] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    if (q !== null) setQuery(q);
    if (cat !== null) setSelectedCategory(cat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSearchError('');

    const timer = setTimeout(() => {
      searchSkills({
        keyword: query,
        category: selectedCategory,
        level: selectedLevel,
        type: skillTypeFilter,
      })
        .then((list) => {
          if (active) setOfferings(list);
        })
        .catch((err) => {
          if (active) {
            setSearchError(extractApiError(err, 'Unable to search peer skills.'));
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, selectedCategory, selectedLevel, skillTypeFilter]);

  const myTeachableNames = useMemo(() => {
    const own = (currentStudent?.teachSkills || []).map((s) => s.name);
    return own.length > 0 ? own : ['Python', 'Java', 'React.js', 'Web Development'];
  }, [currentStudent?.teachSkills]);

  const openRequestModal = (offering) => {
    setSelectedOffering(offering);
    setOfferedSkill(myTeachableNames[0]);
    setNote('');
    setModalError('');
  };

  const handleConfirmRequest = async (e) => {
    e.preventDefault();
    if (!selectedOffering) return;

    setSending(true);
    setModalError('');
    try {
      await sendExchangeRequest({
        receiverStudentId: selectedOffering.studentId,
        wantedSkillName: selectedOffering.name,
        offeredSkillName: offeredSkill,
        note,
      });

      setSuccessMsg(
        `Exchange request sent to ${selectedOffering.studentName} for ${selectedOffering.name}!`
      );
      setSelectedOffering(null);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (error) {
      setModalError(extractApiError(error, 'Could not send exchange request.'));
    } finally {
      setSending(false);
    }
  };

  const isAlreadyRequested = (offering) =>
    requests.some(
      (req) =>
        req.direction === 'sent' &&
        req.studentId === offering.studentId &&
        req.skillTheyTeach?.toLowerCase() === offering.name?.toLowerCase() &&
        (req.status === 'Pending' || req.status === 'Accepted')
    );

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSkillTypeFilter('TEACH');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Search Skills</h1>
          <p className="page-subtitle">
            Discover classmates offering Python, Java, React.js, Photoshop, UI/UX Design,
            and more from across campus.
          </p>
        </div>
        <span className="badge badge-blue">
          {loading ? 'Searching...' : `${offerings.length} peer skills found`}
        </span>
      </div>

      {successMsg && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {searchError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{searchError}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <section className="filter-bar" aria-label="Filter peer skills">
        <div className="form-group">
          <label className="form-label" htmlFor="search-skill-input">
            Search by Skill Name or Keyword
          </label>
          <div className="search-input-wrap">
            <Search size={17} />
            <input
              id="search-skill-input"
              type="text"
              className="form-control"
              placeholder="Try Python, Photoshop, React.js, UI/UX..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="filter-category">
            Category
          </label>
          <select
            id="filter-category"
            className="form-control"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="filter-level">
            Skill Level &amp; Type
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select
              id="filter-level"
              className="form-control"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by Teach or Learn"
              className="form-control"
              value={skillTypeFilter}
              onChange={(e) => setSkillTypeFilter(e.target.value)}
            >
              <option value="TEACH">Can Teach</option>
              <option value="LEARN">Wants to Learn</option>
              <option value="ALL">All Types</option>
            </select>
          </div>
        </div>

        <button type="button" className="btn btn-outline" onClick={resetFilters}>
          <RotateCcw size={16} />
          Reset
        </button>
      </section>

      {/* Skill Results Grid */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: '#475569' }}>Loading peer skills...</p>
        </div>
      ) : offerings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Search size={24} />
          </div>
          <h4>No matching skills found</h4>
          <p>
            No other students currently match those filters. Try resetting filters or
            registering another peer account.
          </p>
        </div>
      ) : (
        <section className="skills-grid">
          {offerings.map((offering) => (
            <SkillCard
              key={offering.id}
              skill={offering}
              mode="search"
              onViewProfile={(studentId) => navigate(`/students/${studentId}`)}
              onSendRequest={openRequestModal}
              alreadyRequested={isAlreadyRequested(offering)}
            />
          ))}
        </section>
      )}

      {/* Send Exchange Request Modal */}
      {selectedOffering && (
        <div className="modal-backdrop" onClick={() => setSelectedOffering(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-label="Send Skill Exchange Request"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Send Skill Exchange Request</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedOffering(null)}
                aria-label="Close modal"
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

            <div
              className="compact-item"
              style={{ marginBottom: '18px', background: '#EFF6FF' }}
            >
              <div className="compact-item-left">
                <StudentAvatar
                  name={selectedOffering.studentName}
                  bg={selectedOffering.avatarBg}
                  size={42}
                />
                <div>
                  <div className="compact-item-title">{selectedOffering.studentName}</div>
                  <div className="compact-item-sub">
                    You want to learn: <strong>{selectedOffering.name}</strong> (
                    {selectedOffering.level})
                  </div>
                </div>
              </div>
            </div>

            <form className="auth-form" onSubmit={handleConfirmRequest}>
              <div className="form-group">
                <label className="form-label" htmlFor="offered-skill-select">
                  Skill You Will Offer in Return
                </label>
                <select
                  id="offered-skill-select"
                  className="form-control"
                  value={offeredSkill}
                  onChange={(e) => setOfferedSkill(e.target.value)}
                >
                  {myTeachableNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="exchange-note">
                  Message to {selectedOffering.studentName} (Optional)
                </label>
                <textarea
                  id="exchange-note"
                  className="form-control"
                  placeholder="Introduce yourself and suggest topics or availability..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSelectedOffering(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={sending}>
                  <Send size={16} />
                  {sending ? 'Sending...' : 'Send Exchange Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
