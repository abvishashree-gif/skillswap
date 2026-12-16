import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  HelpCircle,
  Info,
  LogOut,
  Menu,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import StudentAvatar from './StudentAvatar';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ onOpenMobileMenu }) {
  const {
    currentStudent,
    notifications,
    unreadNotificationCount,
    markAllNotificationsRead,
    logout,
  } = useSkillSwap();

  const [searchTerm, setSearchTerm] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      navigate(`/search-skills?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/search-skills');
    }
  };

  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <Search size={18} className="navbar-search-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search skills like Python, React.js, UI/UX..."
            aria-label="Search skills"
          />
        </form>
      </div>

      <div className="navbar-right">
        <ThemeToggle />
        {/* Notifications */}
        <div className="navbar-dropdown-wrapper" ref={notifRef}>
          <button
            type="button"
            className="navbar-icon-btn"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
          >
            <Bell size={20} />
            {unreadNotificationCount > 0 && (
              <span className="notification-dot">{unreadNotificationCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <h4>Notifications</h4>
                {unreadNotificationCount > 0 && (
                  <button
                    type="button"
                    className="dropdown-link-btn"
                    onClick={markAllNotificationsRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="notification-list">
                {notifications.length === 0 ? (
                  <p style={{ padding: '12px', fontSize: '0.86rem', color: '#64748B' }}>
                    You are all caught up!
                  </p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`notification-item ${item.read ? '' : 'unread'}`}
                    >
                      <div className="notification-item-title">{item.title}</div>
                      <div className="notification-item-msg">{item.message}</div>
                      <div className="notification-item-time">{item.time}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="navbar-dropdown-wrapper" ref={profileRef}>
          <button
            type="button"
            className="profile-trigger"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
          >
            <StudentAvatar
              name={currentStudent?.fullName || 'Student'}
              bg={currentStudent?.avatarBg || '#2563EB'}
              size={34}
            />
            <div className="profile-trigger-meta">
              <span className="profile-trigger-name">
                {currentStudent?.fullName || 'Student'}
              </span>
              <span className="profile-trigger-role">
                {currentStudent?.department || 'SkillSwap'}
              </span>
            </div>
            <ChevronDown size={16} color="#64748B" />
          </button>

          {showProfileMenu && (
            <div className="dropdown-menu profile-menu">
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/profile');
                }}
              >
                <User size={17} />
                My Profile
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/manage-skills');
                }}
              >
                <Sparkles size={17} />
                Manage Skills
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/about');
                }}
              >
                <Info size={17} />
                About Us
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/help');
                }}
              >
                <HelpCircle size={17} />
                Help / FAQ
              </button>
              <div className="dropdown-divider" />
              <button
                type="button"
                className="dropdown-item danger"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
