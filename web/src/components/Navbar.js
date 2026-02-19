import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styled, { css } from 'styled-components';

// We'll use inline styles since no styled-components in this setup
const navStyles = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    backgroundColor: 'rgba(10, 10, 15, 0.85)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid var(--border)',
    padding: '0 24px',
  },
  inner: {
    maxWidth: 1200,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
  },
  logo: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize: 22,
    background: 'linear-gradient(135deg, #7c6dfa, #a89dff)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.5px',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const linkStyle = (path) => ({
    padding: '8px 16px',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
    color: isActive(path) ? 'var(--accent-light)' : 'var(--text-secondary)',
    backgroundColor: isActive(path) ? 'var(--accent-glow)' : 'transparent',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    border: 'none',
    fontFamily: 'inherit',
    textDecoration: 'none',
    display: 'inline-block',
  });

  const btnStyle = {
    padding: '8px 20px',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    background: 'linear-gradient(135deg, var(--accent), #6c5ce7)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  };

  return (
    <nav style={navStyles.nav}>
      <div style={navStyles.inner}>
        <Link to="/" style={navStyles.logo}>
          ◈ Marketplace
        </Link>
        <div style={navStyles.links}>
          <Link to="/" style={linkStyle('/')}>Browse</Link>
          {user && (
            <Link to="/favorites" style={linkStyle('/favorites')}>
              ♥ Favorites
            </Link>
          )}
          {user ? (
            <>
              <span style={{ color: 'var(--text-muted)', fontSize: 13, padding: '0 8px' }}>
                {user.name}
              </span>
              <button onClick={handleLogout} style={{ ...linkStyle('/'), cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'inherit' }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={linkStyle('/login')}>Login</Link>
              <Link to="/register" style={{ ...btnStyle, display: 'inline-block', textDecoration: 'none' }}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
