import React from 'react';
import { ArrowLeftRight, Calendar, Check, Eye, X } from 'lucide-react';
import StudentAvatar from './StudentAvatar';

export default function RequestCard({
  request,
  onAccept,
  onReject,
  onCancel,
  onViewProfile,
  onScheduleSession,
}) {
  const statusClass =
    request.status === 'Accepted'
      ? 'badge-accepted'
      : request.status === 'Rejected'
      ? 'badge-rejected'
      : 'badge-pending';

  return (
    <article className="request-card">
      <div className="request-card-top">
        <div className="skill-card-student">
          <StudentAvatar
            name={request.studentName}
            bg={request.avatarBg}
            size={44}
          />
          <div>
            <div className="skill-card-student-name">{request.studentName}</div>
            <div className="skill-card-dept">{request.department}</div>
          </div>
        </div>
        <span className={`badge ${statusClass}`}>{request.status}</span>
      </div>

      <div className="request-swap-box">
        <div>
          <div className="swap-col-label">Skill They Teach</div>
          <div className="swap-col-skill">{request.skillTheyTeach}</div>
        </div>
        <div className="swap-arrow" aria-hidden="true">
          <ArrowLeftRight size={15} />
        </div>
        <div>
          <div className="swap-col-label">Skill They Want</div>
          <div className="swap-col-skill">{request.skillTheyWant}</div>
        </div>
      </div>

      {request.note && <p className="request-note">"{request.note}"</p>}

      <div className="card-meta-row">
        <span className="card-meta-item">
          <Calendar size={15} />
          Requested on {request.requestDate}
        </span>
      </div>

      <div className="card-actions-row">
        {request.direction === 'received' && request.status === 'Pending' && (
          <>
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => onAccept(request.id)}
            >
              <Check size={15} />
              Accept
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => onReject(request.id)}
            >
              <X size={15} />
              Reject
            </button>
          </>
        )}

        {request.direction === 'sent' && request.status === 'Pending' && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(request.id)}
          >
            <X size={15} />
            Cancel Request
          </button>
        )}

        {request.status === 'Accepted' && onScheduleSession && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onScheduleSession(request)}
          >
            <Calendar size={15} />
            Schedule Session
          </button>
        )}

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onViewProfile(request.studentId)}
        >
          <Eye size={15} />
          View Profile
        </button>
      </div>
    </article>
  );
}
