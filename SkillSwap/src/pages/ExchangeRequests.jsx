import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import RequestCard from '../components/RequestCard';
import { useSkillSwap } from '../context/SkillSwapContext';
import { extractApiError } from '../services/api';

export default function ExchangeRequests() {
  const {
    receivedRequests,
    sentRequests,
    acceptedRequests,
    acceptRequest,
    rejectRequest,
    cancelRequest,
  } = useSkillSwap();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'received' | 'sent' | 'accepted'
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const notify = (msg) => {
    setErrorMessage('');
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const handleAccept = async (id) => {
    setErrorMessage('');
    try {
      await acceptRequest(id);
      notify('Exchange request accepted! You can now schedule a learning session.');
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Failed to accept request.'));
    }
  };

  const handleReject = async (id) => {
    setErrorMessage('');
    try {
      await rejectRequest(id);
      notify('Exchange request rejected.');
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Failed to reject request.'));
    }
  };

  const handleCancel = async (id) => {
    setErrorMessage('');
    try {
      await cancelRequest(id);
      notify('Sent exchange request cancelled.');
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Failed to cancel request.'));
    }
  };

  const handleScheduleFromRequest = (req) => {
    navigate(
      `/learning-sessions?studentId=${encodeURIComponent(
        req.studentId
      )}&skill=${encodeURIComponent(req.skillTheyTeach)}`
    );
  };

  const renderSection = (title, items, emptyText) => (
    <section style={{ marginBottom: '28px' }}>
      <div className="section-card-header">
        <h2 className="section-card-title">{title}</h2>
        <span className="badge badge-navy">{items.length}</span>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <ArrowLeftRight size={22} />
          </div>
          <h4>Nothing here yet</h4>
          <p>{emptyText}</p>
        </div>
      ) : (
        <div className="cards-grid-2">
          {items.map((req) => (
            <RequestCard
              key={req.id}
              request={req}
              onAccept={handleAccept}
              onReject={handleReject}
              onCancel={handleCancel}
              onViewProfile={(studentId) => navigate(`/students/${studentId}`)}
              onScheduleSession={handleScheduleFromRequest}
            />
          ))}
        </div>
      )}
    </section>
  );

  const totalCount = receivedRequests.length + sentRequests.length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Skill Exchange Requests</h1>
          <p className="page-subtitle">
            Review incoming swap offers, track sent requests, and connect with accepted
            learning partners.
          </p>
        </div>
      </div>

      {statusMessage && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="tabs-bar" role="tablist">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Sections <span className="tab-count">{totalCount}</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'received' ? 'active' : ''}`}
          onClick={() => setActiveTab('received')}
        >
          Received Requests <span className="tab-count">{receivedRequests.length}</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'sent' ? 'active' : ''}`}
          onClick={() => setActiveTab('sent')}
        >
          Sent Requests <span className="tab-count">{sentRequests.length}</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'accepted' ? 'active' : ''}`}
          onClick={() => setActiveTab('accepted')}
        >
          Accepted Requests <span className="tab-count">{acceptedRequests.length}</span>
        </button>
      </div>

      {(activeTab === 'all' || activeTab === 'received') &&
        renderSection(
          '1. Received Requests',
          receivedRequests,
          'No incoming skill exchange requests at the moment.'
        )}

      {(activeTab === 'all' || activeTab === 'sent') &&
        renderSection(
          '2. Sent Requests',
          sentRequests,
          'Visit Search Skills to send a skill exchange request to a peer.'
        )}

      {(activeTab === 'all' || activeTab === 'accepted') &&
        renderSection(
          '3. Accepted Requests',
          acceptedRequests,
          'Accept a received request or wait for a peer to accept yours.'
        )}
    </div>
  );
}
