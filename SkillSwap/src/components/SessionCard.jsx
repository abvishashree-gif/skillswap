import React from 'react';
import { Calendar, CheckCircle2, Clock, Edit3, MessageSquarePlus, XCircle } from 'lucide-react';
import StudentAvatar from './StudentAvatar';

export default function SessionCard({
  session,
  onMarkCompleted,
  onCancelSession,
  onEditSession,
  onGiveFeedback,
}) {
  const statusBadge =
    session.status === 'Completed'
      ? 'badge-completed'
      : session.status === 'Cancelled'
      ? 'badge-cancelled'
      : 'badge-upcoming';

  return (
    <article className="session-card">
      <div className="session-card-top">
        <div className="skill-card-student">
          <StudentAvatar name={session.studentName} bg="#172554" size={44} />
          <div>
            <div className="skill-card-student-name">{session.studentName}</div>
            <div className="skill-card-dept">Skill: {session.skillName}</div>
          </div>
        </div>
        <span className={`badge ${statusBadge}`}>{session.status}</span>
      </div>

      <p className="skill-card-desc">{session.description}</p>

      <div className="card-meta-row">
        <span className="card-meta-item">
          <Calendar size={15} />
          {session.date}
        </span>
        <span className="card-meta-item">
          <Clock size={15} />
          {session.time}
        </span>
      </div>

      <div className="card-actions-row">
        {session.status === 'Upcoming' && (
          <>
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => onMarkCompleted(session.id)}
            >
              <CheckCircle2 size={15} />
              Mark Completed
            </button>
            {onEditSession && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onEditSession(session)}
              >
                <Edit3 size={15} />
                Edit
              </button>
            )}
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => onCancelSession(session.id)}
            >
              <XCircle size={15} />
              Cancel
            </button>
          </>
        )}

        {session.status === 'Completed' && onGiveFeedback && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onGiveFeedback(session)}
          >
            <MessageSquarePlus size={15} />
            Leave Feedback
          </button>
        )}
      </div>
    </article>
  );
}
