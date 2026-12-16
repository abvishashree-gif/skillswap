import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Sparkles } from 'lucide-react';
import SkillCard from '../components/SkillCard';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/sampleData';
import { useSkillSwap } from '../context/SkillSwapContext';
import { extractApiError } from '../services/api';

const EMPTY_FORM = {
  name: '',
  category: SKILL_CATEGORIES[0],
  level: SKILL_LEVELS[1],
  type: 'teach',
  description: '',
};

export default function ManageSkills() {
  const { currentStudent, addSkill, updateSkill, deleteSkill } = useSkillSwap();

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingSkill, setEditingSkill] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'teach' | 'learn'
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  const teachSkills = (currentStudent?.teachSkills || []).map((s) => ({
    ...s,
    type: 'teach',
  }));
  const learnSkills = (currentStudent?.learnSkills || []).map((s) => ({
    ...s,
    type: 'learn',
  }));

  const allSkills = [...teachSkills, ...learnSkills];
  const visibleSkills =
    activeTab === 'teach'
      ? teachSkills
      : activeTab === 'learn'
      ? learnSkills
      : allSkills;

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Skill name is required.';
    if (!form.category) next.category = 'Select a category.';
    if (!form.level) next.level = 'Select a skill level.';
    if (!form.description.trim() || form.description.trim().length < 5) {
      next.description = 'Please enter a brief description (at least 5 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorBanner('');
    setFeedbackBanner('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (editingSkill) {
        await updateSkill(editingSkill.id, form.type, {
          name: form.name.trim(),
          category: form.category,
          level: form.level,
          description: form.description.trim(),
        });
        setFeedbackBanner(`Updated "${form.name.trim()}" in MongoDB.`);
        setEditingSkill(null);
      } else {
        await addSkill(form);
        setFeedbackBanner(`Added "${form.name.trim()}" to your profile.`);
      }

      setForm(EMPTY_FORM);
      setErrors({});
      setTimeout(() => setFeedbackBanner(''), 3500);
    } catch (error) {
      setErrorBanner(extractApiError(error, 'Failed to save skill.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (skillId) => {
    setErrorBanner('');
    setFeedbackBanner('');
    try {
      await deleteSkill(skillId);
      setFeedbackBanner('Skill removed from your profile.');
      setTimeout(() => setFeedbackBanner(''), 3500);
    } catch (error) {
      setErrorBanner(extractApiError(error, 'Could not delete skill.'));
    }
  };

  const handleStartEdit = (skill) => {
    setEditingSkill(skill);
    setForm({
      name: skill.name,
      category: skill.category,
      level: skill.level,
      type: skill.type,
      description: skill.description,
    });
    setErrors({});
    setErrorBanner('');
  };

  const handleCancelEdit = () => {
    setEditingSkill(null);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Skills</h1>
          <p className="page-subtitle">
            Add skills you can teach classmates or skills you want to learn through swaps.
          </p>
        </div>
      </div>

      {feedbackBanner && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {errorBanner && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{errorBanner}</span>
        </div>
      )}

      <div className="manage-skills-layout">
        {/* Add / Edit Skill Form */}
        <section className="card">
          <h2 className="section-card-title" style={{ marginBottom: '18px' }}>
            <Plus size={19} color="#2563EB" />
            {editingSkill ? 'Edit Skill' : 'Add New Skill'}
          </h2>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="skill-name">
                Skill Name
              </label>
              <input
                id="skill-name"
                type="text"
                className={`form-control ${errors.name ? 'has-error' : ''}`}
                placeholder="e.g., Python, React.js, UI/UX Design"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="skill-type">
                Skill Direction
              </label>
              <select
                id="skill-type"
                className="form-control"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="teach">Skills I Can Teach</option>
                <option value="learn">Skills I Want to Learn</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="skill-category">
                Skill Category
              </label>
              <select
                id="skill-category"
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="skill-level">
                Skill Level
              </label>
              <select
                id="skill-level"
                className="form-control"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
              >
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="skill-desc">
                Description
              </label>
              <textarea
                id="skill-desc"
                className={`form-control ${errors.description ? 'has-error' : ''}`}
                placeholder="Describe topics you cover or what you want to learn..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                  : editingSkill
                  ? 'Update Skill'
                  : 'Add Skill'}
              </button>
              {editingSkill && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Skill Cards List */}
        <div>
          <div className="tabs-bar" role="tablist">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Skills <span className="tab-count">{allSkills.length}</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'teach' ? 'active' : ''}`}
              onClick={() => setActiveTab('teach')}
            >
              Can Teach <span className="tab-count">{teachSkills.length}</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'learn' ? 'active' : ''}`}
              onClick={() => setActiveTab('learn')}
            >
              Want to Learn <span className="tab-count">{learnSkills.length}</span>
            </button>
          </div>

          {visibleSkills.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Sparkles size={24} />
              </div>
              <h4>No skills in this list yet</h4>
              <p>Use the form on the left to add a skill you can teach or want to learn.</p>
            </div>
          ) : (
            <div className="cards-grid-2">
              {visibleSkills.map((skill) => (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  mode="manage"
                  onEdit={handleStartEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
