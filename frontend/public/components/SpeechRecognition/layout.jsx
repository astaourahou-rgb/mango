import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import './Layout.css';

const Layout = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Tableau de bord', icon: '🏠' },
    { path: '/lessons', label: 'Leçons', icon: '📚' },
    { path: '/pronunciation', label: 'Prononciation', icon: '🎤' },
    { path: '/games', label: 'Jeux', icon: '🎮' },
    { path: '/community', label: 'Communauté', icon: '👥' },
    { path: '/progress', label: 'Progrès', icon: '📊' },
    { path: '/offline', label: 'Hors ligne', icon: '📱' },
  ];

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div className="layout" data-theme={theme}>
      <header className="header">
        <div className="header-left">
          <button 
            className="mobile-menu-button"
            onClick={toggleMobileMenu}
            aria-label="Menu mobile"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
          <h1 className="logo">
            <span role="img" aria-label="LinguaLearn">🌍</span>
            LinguaLearn
          </h1>
        </div>

        <nav className={`main-nav ${mobileMenuOpen ? 'open' : ''}`}>
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => 
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-level">{user?.level}</span>
          </div>
          
          <button 
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Basculer vers le thème ${isDark ? 'clair' : 'sombre'}`}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          
          <NavLink to="/profile" className="profile-link">
            <span className="profile-icon">👤</span>
          </NavLink>
          
          <button 
            className="logout-button"
            onClick={handleLogout}
            aria-label="Déconnexion"
          >
            🚪
          </button>
        </div>
      </header>

      <aside className={`mobile-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-user-info">
          <div className="mobile-user-avatar">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="mobile-user-details">
            <h3>{user?.name}</h3>
            <p>Niveau: {user?.level}</p>
            <p>Points: {user?.totalXp || 0}</p>
          </div>
        </div>
        
        <nav className="mobile-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `mobile-nav-link ${isActive ? 'active' : ''}`
              }
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="mobile-nav-icon">{item.icon}</span>
              <span className="mobile-nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        
        <div className="mobile-actions">
          <button 
            className="mobile-logout"
            onClick={handleLogout}
          >
            🚪 Déconnexion
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="content-container">
          <Outlet />
        </div>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <p>© 2024 LinguaLearn. Tous droits réservés.</p>
          <div className="footer-links">
            <a href="/privacy">Confidentialité</a>
            <a href="/terms">Conditions</a>
            <a href="/contact">Contact</a>
            <a href="/help">Aide</a>
          </div>
        </div>
      </footer>

      {/* Overlay pour le menu mobile */}
      {mobileMenuOpen && (
        <div 
          className="mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;