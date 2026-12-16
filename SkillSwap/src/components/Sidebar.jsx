import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  BookOpenCheck,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  MessageSquareHeart,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { logout, requests, currentStudent } = useSkillSwap();
  const navigate = useNavigate();

  const pendingCount = requests.filter(
    (req) => req.direction === 'received' && req.status === 'Pending'
  ).length;

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/profile', label: 'My Profile', icon: User },
    { to: '/manage-skills', label: 'Manage Skills', icon: Sparkles },
    { to: '/search-skills', label: 'Search Skills', icon: Search },
    {
      to: '/exchange-requests',
      label: 'Exchange Requests',
      icon: ArrowLeftRight,
      badge: pendingCount > 0 ? pendingCount : null,
    },
    { to: '/learning-sessions', label: 'Learning Sessions', icon: CalendarClock },
    { to: '/feedback', label: 'Feedback', icon: MessageSquareHeart },
    { to: '/chat', label: 'Messages', icon: MessageCircle },
    ...(currentStudent?.role === 'admin'
      ? [{ to: '/admin', label: 'Admin Console', icon: ShieldCheck }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    onCloseMobile();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <NavLink to="/dashboard" className="brand-logo" onClick={onCloseMobile}>
            <div className="brand-icon">
              <BookOpenCheck size={22} />
            </div>
            <span className="brand-text">SkillSwap</span>
          </NavLink>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          {mobileOpen && (
            <button
              type="button"
              className="sidebar-collapse-btn"
              style={{ display: 'flex' }}
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Main Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon size={20} />
                <span>{item.label}</span>
                {item.badge && <span className="sidebar-link-badge">{item.badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link sidebar-logout-btn"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
