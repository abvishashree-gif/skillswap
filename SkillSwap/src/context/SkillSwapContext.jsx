import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authApi,
  dashboardApi,
  extractApiError,
  feedbackApi,
  getStoredToken,
  requestApi,
  sessionApi,
  setStoredToken,
  setUnauthorizedHandler,
  skillApi,
  studentApi,
} from '../services/api';
import { DEMO_CREDENTIALS } from '../data/sampleData';

const SkillSwapContext = createContext(null);

function toTitleCase(value = '') {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function normalizeSkill(raw) {
  return {
    id: raw.id,
    studentId: raw.studentId || raw.student?.id,
    name: raw.skillName,
    category: raw.skillCategory,
    level: toTitleCase(raw.skillLevel),
    description: raw.description,
    type: (raw.skillType || 'TEACH').toLowerCase(),
    createdAt: raw.createdAt ? String(raw.createdAt).slice(0, 10) : '',
  };
}

function normalizeSearchSkill(raw) {
  const base = normalizeSkill(raw);
  return {
    ...base,
    studentId: raw.student?.id || base.studentId,
    studentName: raw.student?.fullName || 'Student',
    studentCode: raw.student?.studentId || '',
    department: raw.student?.department || '',
    yearOfStudy: raw.student?.yearOfStudy || '',
    avatarBg: '#2563EB',
  };
}

function normalizeRequest(raw, direction, currentUserId) {
  const statusMap = {
    PENDING: 'Pending',
    ACCEPTED: 'Accepted',
    REJECTED: 'Rejected',
    CANCELLED: 'Cancelled',
  };

  const isSender = raw.senderStudentId === currentUserId;
  let peerId = raw.senderStudentId;
  let peerName = raw.senderName;
  let peerDept = raw.senderDepartment;
  let skillTheyTeach = raw.skillOffered;
  let skillTheyWant = raw.skillRequested;

  if (direction === 'sent' || (direction === 'accepted' && isSender)) {
    peerId = raw.receiverStudentId;
    peerName = raw.receiverName;
    peerDept = raw.receiverDepartment;
    skillTheyTeach = raw.skillRequested;
    skillTheyWant = raw.skillOffered;
  }

  return {
    id: raw.id,
    direction,
    senderStudentId: raw.senderStudentId,
    receiverStudentId: raw.receiverStudentId,
    studentId: peerId,
    studentName: peerName || 'Student',
    department: peerDept || '',
    avatarBg: direction === 'received' ? '#2563EB' : '#7C3AED',
    skillTheyTeach,
    skillTheyWant,
    skillOffered: raw.skillOffered,
    skillRequested: raw.skillRequested,
    requestDate: raw.requestDate ? String(raw.requestDate).slice(0, 10) : '',
    status: statusMap[raw.requestStatus] || toTitleCase(raw.requestStatus),
    note: raw.message || '',
  };
}

function normalizeSession(raw, currentUserId) {
  const isStudentA = raw.studentAId === currentUserId;
  const partnerId = isStudentA ? raw.studentBId : raw.studentAId;
  const partnerName = isStudentA ? raw.studentBName : raw.studentAName;

  const statusMap = {
    SCHEDULED: 'Upcoming',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  };

  return {
    id: raw.id,
    studentAId: raw.studentAId,
    studentBId: raw.studentBId,
    studentId: partnerId,
    studentName: partnerName || 'Student',
    skillName: raw.skillName,
    date: raw.sessionDate || '',
    time: raw.sessionTime ? String(raw.sessionTime).slice(0, 5) : '',
    description: raw.description || '',
    status: statusMap[raw.sessionStatus] || toTitleCase(raw.sessionStatus),
  };
}

function normalizeFeedback(raw) {
  return {
    id: raw.id,
    sessionId: raw.sessionId,
    studentId: raw.receiverStudentId,
    studentName: raw.receiverName || 'Student',
    reviewerStudentId: raw.reviewerStudentId,
    reviewerName: raw.reviewerName || 'Student',
    skillName: raw.skillName || 'Skill Exchange',
    rating: raw.rating,
    comment: raw.comments,
    createdAt: raw.feedbackDate ? String(raw.feedbackDate).slice(0, 10) : '',
  };
}

const EMPTY_DASHBOARD = {
  totalSkillsAdded: 0,
  totalSentRequests: 0,
  totalReceivedRequests: 0,
  acceptedRequests: 0,
  pendingRequests: 0,
  upcomingSessions: 0,
  completedSessions: 0,
  recentActivities: [],
};

export function SkillSwapProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getStoredToken()));
  const [dataLoading, setDataLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  const [currentStudent, setCurrentStudent] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(EMPTY_DASHBOARD);
  const [peerTeachSkills, setPeerTeachSkills] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [acceptedRequests, setAcceptedRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [readNotificationIds, setReadNotificationIds] = useState([]);

  const resetAppState = useCallback(() => {
    setIsAuthenticated(false);
    setCurrentStudent(null);
    setDashboardStats(EMPTY_DASHBOARD);
    setPeerTeachSkills([]);
    setReceivedRequests([]);
    setSentRequests([]);
    setAcceptedRequests([]);
    setSessions([]);
    setFeedbackList([]);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((msg) => {
      resetAppState();
      setGlobalError(msg);
      setAuthChecking(false);
    });
  }, [resetAppState]);

  const refreshAllData = useCallback(async () => {
    setDataLoading(true);
    setGlobalError('');
    try {
      const profileData = await studentApi.getMe();
      const userId = profileData.id;

      const normalizedProfile = {
        ...profileData,
        avatarBg: '#2563EB',
        teachSkills: (profileData.teachSkills || []).map(normalizeSkill),
        learnSkills: (profileData.learnSkills || []).map(normalizeSkill),
      };

      const [
        dashData,
        teachRes,
        receivedRes,
        sentRes,
        acceptedRes,
        sessionsRes,
        feedbackRes,
      ] = await Promise.all([
        dashboardApi.getStats(),
        skillApi.searchTeach({}),
        requestApi.getReceived(),
        requestApi.getSent(),
        requestApi.getAccepted(),
        sessionApi.getAll(),
        feedbackApi.getMine(),
      ]);

      setCurrentStudent(normalizedProfile);
      setDashboardStats(dashData || EMPTY_DASHBOARD);
      setPeerTeachSkills((teachRes || []).map(normalizeSearchSkill));
      setReceivedRequests(
        (receivedRes || []).map((r) => normalizeRequest(r, 'received', userId))
      );
      setSentRequests((sentRes || []).map((r) => normalizeRequest(r, 'sent', userId)));
      setAcceptedRequests(
        (acceptedRes || []).map((r) => normalizeRequest(r, 'accepted', userId))
      );
      setSessions((sessionsRes || []).map((s) => normalizeSession(s, userId)));
      setFeedbackList((feedbackRes || []).map(normalizeFeedback));
      setIsAuthenticated(true);
    } catch (error) {
      const msg = extractApiError(error, 'Failed to load data from server.');
      setGlobalError(msg);
      if (error?.response?.status === 401) {
        setStoredToken(null);
        resetAppState();
      }
      throw error;
    } finally {
      setDataLoading(false);
    }
  }, [resetAppState]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }

    refreshAllData()
      .catch(() => {
        // Error handled inside refreshAllData / interceptor
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, [refreshAllData]);

  const login = async (email, password) => {
    setGlobalError('');
    try {
      const data = await authApi.login({ email: email.trim(), password });
      setStoredToken(data.token);
      await refreshAllData();
      return { ok: true, role: data.student?.role || 'student' };
    } catch (error) {
      return { ok: false, error: extractApiError(error, 'Invalid email or password.') };
    }
  };

  const register = async (formValues) => {
    setGlobalError('');
    try {
      const data = await authApi.register({
        fullName: formValues.fullName.trim(),
        studentId: formValues.studentId.trim(),
        email: formValues.email.trim(),
        department: formValues.department,
        yearOfStudy: formValues.yearOfStudy,
        password: formValues.password,
      });
      setStoredToken(data.token);
      await refreshAllData();
      return { ok: true, role: data.student?.role || 'student' };
    } catch (error) {
      return { ok: false, error: extractApiError(error, 'Registration failed.') };
    }
  };

  const loginAsDemo = async () => {
    const loginRes = await login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    if (loginRes.ok) return loginRes;

    return register({
      fullName: 'Aarav Mehta',
      studentId: 'SS-2026-1042',
      email: DEMO_CREDENTIALS.email,
      department: 'Computer Science',
      yearOfStudy: '3rd Year',
      password: DEMO_CREDENTIALS.password,
    });
  };

  const logout = () => {
    setStoredToken(null);
    setGlobalError('');
    resetAppState();
  };

  const updateProfile = async (profileUpdates) => {
    await studentApi.updateMe(profileUpdates);
    await refreshAllData();
  };

  const addSkill = async (skillData) => {
    await skillApi.add({
      skillName: skillData.name.trim(),
      skillCategory: skillData.category,
      skillLevel: skillData.level.toUpperCase(),
      description: skillData.description.trim(),
      skillType: (skillData.type || 'teach').toUpperCase(),
    });
    await refreshAllData();
  };

  const updateSkill = async (skillId, skillType, updatedFields) => {
    await skillApi.update(skillId, {
      skillName: updatedFields.name.trim(),
      skillCategory: updatedFields.category,
      skillLevel: updatedFields.level.toUpperCase(),
      description: updatedFields.description.trim(),
      skillType: (skillType || 'teach').toUpperCase(),
    });
    await refreshAllData();
  };

  const deleteSkill = async (skillId) => {
    await skillApi.remove(skillId);
    await refreshAllData();
  };

  const searchSkills = async ({ keyword, category, level, type }) => {
    const params = {};
    if (keyword?.trim()) params.keyword = keyword.trim();
    if (category && category !== 'All') params.category = category;
    if (level && level !== 'All') params.level = level.toUpperCase();
    if (type && type !== 'ALL') params.type = type.toUpperCase();

    const results = await skillApi.search(params);
    return (results || []).map(normalizeSearchSkill);
  };

  const getStudentDetails = async (studentId) => {
    const [profile, feedback] = await Promise.all([
      studentApi.getById(studentId),
      feedbackApi.getForStudent(studentId),
    ]);

    return {
      ...profile,
      avatarBg: '#2563EB',
      teachSkills: (profile.teachSkills || []).map(normalizeSkill),
      learnSkills: (profile.learnSkills || []).map(normalizeSkill),
      feedback: (feedback || []).map(normalizeFeedback),
    };
  };

  const sendExchangeRequest = async ({
    receiverStudentId,
    wantedSkillName,
    offeredSkillName,
    note,
  }) => {
    const createdRequest = await requestApi.send({
      receiverStudentId,
      skillOffered: offeredSkillName,
      skillRequested: wantedSkillName,
      message: note?.trim() || '',
    });

    setSentRequests((current) => [
      normalizeRequest(createdRequest, 'sent', currentStudent.id),
      ...current,
    ]);
    setDashboardStats((current) => ({
      ...current,
      totalSentRequests: (current.totalSentRequests ?? 0) + 1,
      pendingRequests: (current.pendingRequests ?? 0) + 1,
      recentActivities: [
        {
          type: 'REQUEST',
          description: `Sent exchange request for ${createdRequest.skillRequested} [${createdRequest.requestStatus}]`,
          timestamp: createdRequest.requestDate,
        },
        ...(current.recentActivities || []),
      ].slice(0, 10),
    }));
  };

  const acceptRequest = async (requestId) => {
    await requestApi.accept(requestId);
    await refreshAllData();
  };

  const rejectRequest = async (requestId) => {
    await requestApi.reject(requestId);
    await refreshAllData();
  };

  const cancelRequest = async (requestId) => {
    await requestApi.cancel(requestId);
    await refreshAllData();
  };

  const scheduleSession = async ({ studentId, skillName, date, time, description }) => {
    const normalizedTime = time.length === 5 ? `${time}:00` : time;
    await sessionApi.schedule({
      studentBId: studentId,
      skillName,
      sessionDate: date,
      sessionTime: normalizedTime,
      description: description.trim(),
    });
    await refreshAllData();
  };

  const updateSession = async (
    sessionId,
    { studentId, skillName, date, time, description }
  ) => {
    const normalizedTime = time.length === 5 ? `${time}:00` : time;
    await sessionApi.update(sessionId, {
      studentBId: studentId,
      skillName,
      sessionDate: date,
      sessionTime: normalizedTime,
      description: description.trim(),
    });
    await refreshAllData();
  };

  const updateSessionStatus = async (sessionId, nextStatus) => {
    if (nextStatus === 'Completed') {
      await sessionApi.complete(sessionId);
    } else if (nextStatus === 'Cancelled') {
      await sessionApi.cancel(sessionId);
    }
    await refreshAllData();
  };

  const submitFeedback = async ({ sessionId, rating, comment }) => {
    await feedbackApi.submit({
      sessionId,
      rating: Number(rating),
      comments: comment.trim(),
    });
    await refreshAllData();
  };

  const notifications = [
    ...receivedRequests
      .filter((r) => r.status === 'Pending')
      .map((r) => ({
        id: `notif_req_${r.id}`,
        title: 'Incoming Exchange Request',
        message: `${r.studentName} wants to learn ${r.skillTheyWant} and teach ${r.skillTheyTeach}.`,
        time: r.requestDate || 'Recent',
        read: readNotificationIds.includes(`notif_req_${r.id}`),
      })),
    ...sessions
      .filter((s) => s.status === 'Upcoming')
      .map((s) => ({
        id: `notif_ses_${s.id}`,
        title: 'Upcoming Learning Session',
        message: `${s.skillName} with ${s.studentName} on ${s.date} at ${s.time}.`,
        time: s.date || 'Scheduled',
        read: readNotificationIds.includes(`notif_ses_${s.id}`),
      })),
  ];

  const markAllNotificationsRead = () => {
    setReadNotificationIds(notifications.map((n) => n.id));
  };

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  const requests = [...receivedRequests, ...sentRequests];

  return (
    <SkillSwapContext.Provider
      value={{
        isAuthenticated,
        authChecking,
        dataLoading,
        globalError,
        setGlobalError,
        currentStudent,
        dashboardStats,
        peerTeachSkills,
        requests,
        receivedRequests,
        sentRequests,
        acceptedRequests,
        sessions,
        feedbackList,
        notifications,
        unreadNotificationCount,
        login,
        loginAsDemo,
        register,
        logout,
        refreshAllData,
        updateProfile,
        addSkill,
        updateSkill,
        deleteSkill,
        searchSkills,
        getStudentDetails,
        sendExchangeRequest,
        acceptRequest,
        rejectRequest,
        cancelRequest,
        scheduleSession,
        updateSession,
        updateSessionStatus,
        submitFeedback,
        markAllNotificationsRead,
      }}
    >
      {children}
    </SkillSwapContext.Provider>
  );
}

export function useSkillSwap() {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) {
    throw new Error('useSkillSwap must be used within a SkillSwapProvider');
  }
  return ctx;
}
