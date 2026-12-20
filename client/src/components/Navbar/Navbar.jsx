// TODO: Implement navigation and authenticated session controls.
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Plus, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import './nav-bar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const initials = user ? `${user.firstName || ''}${user.lastName || ''}`.toUpperCase() || 'U' : '';

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    showToast('success', 'You have been signed out.');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={() => setMobileOpen(false)}>
          <span className="navbar__logo-badge" aria-hidden="true">
            🐾
          </span>
          <div className="navbar__brand-text">
            <span className="navbar__title">CoverMyPaw</span>
            <span className="navbar__tagline">Because no pet should wait on a bill</span>
          </div>
        </Link>

        <nav className="navbar__links" aria-label="Primary Navigation">
          <NavLink
            to="/explore"
            className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}
          >
            Explore
          </NavLink>
          <NavLink to="/explore?urgency=critical" className="navbar__link">
            Urgent Cases
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}
            >
              Admin Queue
            </NavLink>
          )}
        </nav>

        <div className="navbar__actions">
          <Link to="/create-campaign" className="btn btn--primary navbar__cta">
            <Plus size={18} />
            <span>Start Campaign</span>
          </Link>

          {isAuthenticated ? (
            <div className="navbar__account">
              <button
                type="button"
                className="navbar__avatar"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-label="Account menu"
              >
                {initials}
              </button>

              {dropdownOpen && (
                <div className="navbar__dropdown">
                  <div className="navbar__dropdown-header">
                    <strong>{user.fullName || `${user.firstName} ${user.lastName}`}</strong>
                    <span>{user.role.replace('_', ' ')}</span>
                  </div>
                  <Link
                    to="/dashboard"
                    className="navbar__dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <LayoutDashboard size={16} />
                    <span>My Dashboard</span>
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="navbar__dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <ShieldCheck size={16} />
                      <span>Admin Portal</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    className="navbar__dropdown-item navbar__dropdown-item--danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar__auth-links">
              <Link to="/login" className="navbar__link">
                Sign In
              </Link>
              <Link to="/register" className="btn btn--outline navbar__register-btn">
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            className="navbar__mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="navbar__mobile-drawer">
          <Link to="/explore" className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>
            Explore Campaigns
          </Link>
          <Link
            to="/create-campaign"
            className="navbar__mobile-link"
            onClick={() => setMobileOpen(false)}
          >
            Start Campaign
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="navbar__mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                My Dashboard
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="navbar__mobile-link"
                  onClick={() => setMobileOpen(false)}
                >
                  Admin Portal
                </Link>
              )}
              <button type="button" className="navbar__mobile-link" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="navbar__mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="navbar__mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
