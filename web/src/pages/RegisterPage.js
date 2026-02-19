import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/api';
import { useAuth } from '../context/AuthContext';

const s = {
  page: {
    minHeight: 'calc(100vh - 64px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    background: 'radial-gradient(ellipse at 50% 0%, rgba(124,109,250,0.08) 0%, transparent 60%)',
  },
  box: {
    width: '100%',
    maxWidth: 420,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 24,
    padding: 40,
    animation: 'fadeInUp 0.5s ease forwards',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: 32,
    fontWeight: 800,
    marginBottom: 8,
    background: 'linear-gradient(135deg, #f0eeff, #a89dff)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: { color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 },
  input: {
    width: '100%',
    padding: '12px 16px',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    color: 'var(--text-primary)',
    fontSize: 15,
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
  },
  group: { marginBottom: 20 },
  btn: {
    width: '100%',
    padding: '14px',
    borderRadius: 12,
    background: 'linear-gradient(135deg, var(--accent), #6c5ce7)',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'Syne, sans-serif',
    letterSpacing: '0.3px',
    marginTop: 4,
  },
  error: {
    background: 'rgba(248, 113, 113, 0.1)',
    border: '1px solid rgba(248, 113, 113, 0.3)',
    borderRadius: 10,
    padding: '12px 16px',
    color: 'var(--error)',
    fontSize: 13,
    marginBottom: 20,
  },
  footer: { textAlign: 'center', marginTop: 24, color: 'var(--text-muted)', fontSize: 14 },
  footerLink: { color: 'var(--accent-light)', fontWeight: 600 },
};

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await register(form);
      loginUser(res.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    ...s.input,
    borderColor: focusedField === field ? 'var(--accent)' : 'var(--border)',
    boxShadow: focusedField === field ? '0 0 0 3px var(--accent-glow)' : 'none',
  });

  return (
    <div style={s.page}>
      <div style={s.box}>
        <div style={s.title}>Create account</div>
        <div style={s.subtitle}>Join Micro Marketplace today</div>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={s.group}>
            <label style={s.label}>Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              style={inputStyle('name')}
              placeholder="Alice Johnson"
              required
            />
          </div>
          <div style={s.group}>
            <label style={s.label}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              style={inputStyle('email')}
              placeholder="you@example.com"
              required
            />
          </div>
          <div style={s.group}>
            <label style={s.label}>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              style={inputStyle('password')}
              placeholder="Min 6 characters"
              required
            />
          </div>
          <button
            type="submit"
            style={{ ...s.btn, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
        </form>

        <div style={s.footer}>
          Already have an account?{' '}
          <Link to="/login" style={s.footerLink}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
