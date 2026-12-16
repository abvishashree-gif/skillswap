import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Search, Send, Users } from 'lucide-react';
import StudentAvatar from '../components/StudentAvatar';
import { useSkillSwap } from '../context/SkillSwapContext';
import { chatApi, extractApiError } from '../services/api';

export default function Chat() {
  const { currentStudent } = useSkillSwap();
  const [people, setPeople] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const messageEndRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([chatApi.getPeople(), chatApi.getConversations()])
      .then(([availablePeople, activeConversations]) => {
        if (!active) return;
        setPeople(availablePeople);
        setConversations(activeConversations);
      })
      .catch((requestError) => {
        if (active) setError(extractApiError(requestError, 'Could not load messages.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      chatApi.getConversations()
        .then(setConversations)
        .catch((requestError) => {
          setError(extractApiError(requestError, 'Could not refresh conversations.'));
        });
    }, 8000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return undefined;
    }
    let active = true;
    const refreshMessages = () => chatApi.getMessages(selectedId)
      .then((items) => {
        if (active) setMessages(items);
      })
      .catch((requestError) => {
        if (active) setError(extractApiError(requestError, 'Could not load this conversation.'));
      });
    refreshMessages();
    const intervalId = window.setInterval(refreshMessages, 5000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [selectedId]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const contacts = useMemo(() => {
    const merged = new Map();
    conversations.forEach((person) => merged.set(person.id, person));
    people.forEach((person) => {
      if (!merged.has(person.id)) merged.set(person.id, person);
    });
    return [...merged.values()].filter((person) =>
      `${person.fullName} ${person.department}`.toLowerCase().includes(search.toLowerCase())
    );
  }, [conversations, people, search]);

  const selectedPerson = contacts.find((person) => person.id === selectedId);

  const handleSend = async (event) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || !selectedId || sending) return;
    setError('');
    setSending(true);
    try {
      const sentMessage = await chatApi.sendMessage(selectedId, message);
      setMessages((current) => [...current, sentMessage]);
      setDraft('');
      setConversations(await chatApi.getConversations());
    } catch (requestError) {
      setError(extractApiError(requestError, 'Message could not be sent.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="chat-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Messages</h1>
          <p className="page-subtitle">Keep your skill exchange conversations in one place.</p>
        </div>
        <span className="badge badge-purple"><MessageCircle size={14} /> Peer chat</span>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="chat-layout card">
        <aside className="chat-people-panel">
          <div className="chat-panel-heading">
            <div>
              <h2>Connections</h2>
              <span>{contacts.length} students</span>
            </div>
            <Users size={19} />
          </div>
          <label className="chat-search">
            <Search size={16} aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find a student"
              aria-label="Find a student"
            />
          </label>
          <div className="chat-contact-list">
            {loading ? (
              <p className="chat-empty">Loading your connections…</p>
            ) : contacts.length === 0 ? (
              <p className="chat-empty">No students found yet.</p>
            ) : contacts.map((person) => (
              <button
                type="button"
                key={person.id}
                className={`chat-contact ${person.id === selectedId ? 'active' : ''}`}
                onClick={() => {
                  setError('');
                  setSelectedId(person.id);
                }}
              >
                <StudentAvatar name={person.fullName} size={42} />
                <span className="chat-contact-copy">
                  <strong>{person.fullName}</strong>
                  <small>{person.latestMessage || person.department}</small>
                </span>
                {person.unreadCount > 0 && (
                  <span className="chat-unread">{person.unreadCount}</span>
                )}
              </button>
            ))}
          </div>
        </aside>

        <div className="chat-thread">
          {selectedPerson ? (
            <>
              <header className="chat-thread-header">
                <StudentAvatar name={selectedPerson.fullName} size={42} />
                <div>
                  <strong>{selectedPerson.fullName}</strong>
                  <span>{selectedPerson.department}</span>
                </div>
              </header>
              <div className="chat-messages" aria-live="polite">
                {messages.length === 0 ? (
                  <div className="chat-empty-thread">
                    <span className="chat-empty-icon"><MessageCircle size={24} /></span>
                    <strong>Start the conversation</strong>
                    <p>Say hello and talk about what you’d like to learn or teach.</p>
                  </div>
                ) : messages.map((message) => {
                  const mine = message.senderStudentId === currentStudent?.id;
                  return (
                    <div className={`chat-message-row ${mine ? 'mine' : ''}`} key={message.id}>
                      <div className="chat-message-bubble">
                        <p>{message.message}</p>
                        <time>{new Date(message.sentAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>
                      </div>
                    </div>
                  );
                })}
                <div ref={messageEndRef} />
              </div>
              <form className="chat-composer" onSubmit={handleSend}>
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={2000}
                  placeholder="Write a message…"
                  aria-label="Write a message"
                />
                <button className="btn btn-primary" type="submit" disabled={!draft.trim() || sending}>
                  <Send size={17} />
                  <span>{sending ? 'Sending' : 'Send'}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="chat-empty-thread">
              <span className="chat-empty-icon"><MessageCircle size={24} /></span>
              <strong>Your next great collaboration starts here.</strong>
              <p>Select a student to open a conversation.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
