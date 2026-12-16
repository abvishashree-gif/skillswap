import React from 'react';
import { ArrowRight, Edit3, Eye, Send, Star, Trash2 } from 'lucide-react';
import StudentAvatar from './StudentAvatar';

export default function SkillCard({
  skill,
  mode = 'search', // 'search' | 'manage'
  onViewProfile,
  onSendRequest,
  onEdit,
  onDelete,
  alreadyRequested = false,
}) {
  const levelBadgeClass =
    skill.level === 'Advanced'
      ? 'badge-purple'
      : skill.level === 'Intermediate'
      ? 'badge-blue'
      : 'badge-navy';

  return (
    <article className="skill-card">
      <div>
        {mode === 'search' && (
          <div className="skill-card-student" style={{ marginBottom: '14px' }}>
            <StudentAvatar
              name={skill.studentName}
              bg={skill.avatarBg}
              size={44}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="skill-card-student-name">{skill.studentName}</div>
              <div className="skill-card-dept">
                {skill.department} &bull; {skill.yearOfStudy}
              </div>
            </div>
            {skill.rating && (
              <span className="badge badge-pending" title="Student peer rating">
                <Star size={12} fill="#D97706" color="#D97706" />
                {skill.rating.toFixed(1)}
              </span>
            )}
          </div>
        )}

        <h3 className="skill-card-title">{skill.name}</h3>

        <div className="skill-card-badges">
          <span className="badge badge-blue">{skill.category}</span>
          <span className={`badge ${levelBadgeClass}`}>{skill.level}</span>
          {mode === 'manage' && (
            <span
              className={`badge ${
                skill.type === 'learn' ? 'badge-pending' : 'badge-accepted'
              }`}
            >
              {skill.type === 'learn' ? 'Want to Learn' : 'Can Teach'}
            </span>
          )}
        </div>

        <p className="skill-card-desc">{skill.description}</p>
      </div>

      {mode === 'search' ? (
        <div className="skill-card-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onViewProfile(skill.studentId)}
          >
            <Eye size={15} />
            View Profile
          </button>
          <button
            type="button"
            className={`btn btn-sm ${alreadyRequested ? 'btn-outline' : 'btn-primary'}`}
            onClick={() => onSendRequest(skill)}
            disabled={alreadyRequested}
          >
            {alreadyRequested ? (
              <>Requested</>
            ) : (
              <>
                <Send size={15} />
                Request
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="skill-card-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onEdit(skill)}
          >
            <Edit3 size={15} />
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onDelete(skill.id, skill.type)}
          >
            <Trash2 size={15} />
            Remove
          </button>
        </div>
      )}
    </article>
  );
}
