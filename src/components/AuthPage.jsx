import React, { useState, useCallback } from 'react';
import heroImage from '../assets/login_hero.png';
import {
  Mail, Lock, Eye, EyeOff, User, Building2,
  ShieldCheck, AlertCircle, CheckCircle, Lightbulb,
  BarChart3, Package, ShoppingCart, Calculator
} from 'lucide-react';

/* ── Demo accounts the app accepts on login ─────────────────── */
const DEMO_ACCOUNTS = [
  { email: 'admin@erpnext.com',   password: 'admin123',  role: 'System Manager',  name: 'Akhila Admin'    },
  { email: 'stock@erpnext.com',   password: 'stock123',  role: 'Stock Manager',   name: 'Stock Analyst'   },
  { email: 'sales@erpnext.com',   password: 'sales123',  role: 'Sales User',      name: 'Sales Rep'       },
  { email: 'accounts@erpnext.com',password: 'accts123',  role: 'Accounts User',   name: 'Finance Analyst' },
];

/* ── Role selection cards for sign-up ───────────────────────── */
const ROLE_OPTIONS = [
  { role: 'System Manager',  icon: ShieldCheck,   desc: 'Full admin access to all modules'   },
  { role: 'Stock Manager',   icon: Package,       desc: 'Inventory & procurement operations'  },
  { role: 'Sales User',      icon: ShoppingCart,  desc: 'Customer orders & deliveries'        },
  { role: 'Accounts User',   icon: Calculator,    desc: 'Ledger, invoices & P&L reports'      },
];

/* ── Password strength scorer ───────────────────────────────── */
function getStrength(pw) {
  if (!pw) return { pct: 0, label: '', color: '#e2e8f0' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { pct: 20,  label: 'Too weak',  color: '#ef4444' },
    { pct: 40,  label: 'Weak',      color: '#f97316' },
    { pct: 60,  label: 'Fair',      color: '#eab308' },
    { pct: 80,  label: 'Good',      color: '#22c55e' },
    { pct: 100, label: 'Strong',    color: '#16a34a' },
  ];
  return map[score - 1] || map[0];
}

export default function AuthPage({ onAuthSuccess }) {
  const [tab, setTab] = useState('login');   // 'login' | 'signup'
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  /* Login state */
  const [loginEmail, setLoginEmail]     = useState('');
  const [loginPw, setLoginPw]           = useState('');
  const [loginErrors, setLoginErrors]   = useState({});

  /* Sign-up state */
  const [signupName, setSignupName]         = useState('');
  const [signupEmail, setSignupEmail]       = useState('');
  const [signupOrg, setSignupOrg]           = useState('');
  const [signupPw, setSignupPw]             = useState('');
  const [signupConfirm, setSignupConfirm]   = useState('');
  const [signupRole, setSignupRole]         = useState('System Manager');
  const [signupErrors, setSignupErrors]     = useState({});

  /* stored sign-up accounts (in-memory) */
  const [registeredAccounts, setRegisteredAccounts] = useState([...DEMO_ACCOUNTS]);

  /* ── Helpers ─────────────────────────────────────────────── */
  const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  /* ── Login handler ───────────────────────────────────────── */
  const handleLogin = useCallback((e) => {
    e.preventDefault();
    const errors = {};
    if (!loginEmail.trim()) errors.email = 'Email address is required.';
    else if (!isValidEmail(loginEmail)) errors.email = 'Enter a valid email address.';
    if (!loginPw) errors.password = 'Password is required.';
    if (Object.keys(errors).length) { setLoginErrors(errors); return; }

    setLoginErrors({});
    setLoading(true);
    setTimeout(() => {
      const match = registeredAccounts.find(
        a => a.email.toLowerCase() === loginEmail.toLowerCase() && a.password === loginPw
      );
      setLoading(false);
      if (!match) {
        setLoginErrors({ password: 'Incorrect email or password. Check the Demo Accounts below.' });
        return;
      }
      onAuthSuccess({ name: match.name, role: match.role, email: match.email });
    }, 900);
  }, [loginEmail, loginPw, registeredAccounts, onAuthSuccess]);

  /* ── Sign-up handler ─────────────────────────────────────── */
  const handleSignup = useCallback((e) => {
    e.preventDefault();
    const errors = {};
    if (!signupName.trim()) errors.name = 'Full name is required.';
    if (!signupEmail.trim()) errors.email = 'Email is required.';
    else if (!isValidEmail(signupEmail)) errors.email = 'Enter a valid email address.';
    else if (registeredAccounts.find(a => a.email.toLowerCase() === signupEmail.toLowerCase()))
      errors.email = 'This email is already registered. Please log in.';
    if (!signupOrg.trim()) errors.org = 'Organisation / company name is required.';
    if (!signupPw) errors.password = 'Password is required.';
    else if (signupPw.length < 6) errors.password = 'Password must be at least 6 characters.';
    if (signupPw !== signupConfirm) errors.confirm = 'Passwords do not match.';
    if (Object.keys(errors).length) { setSignupErrors(errors); return; }

    setSignupErrors({});
    setLoading(true);
    setTimeout(() => {
      const newUser = { email: signupEmail, password: signupPw, role: signupRole, name: signupName };
      setRegisteredAccounts(prev => [...prev, newUser]);
      setLoading(false);
      setSuccess(`Account created! Signing you in as ${signupRole}…`);
      setTimeout(() => {
        onAuthSuccess({ name: signupName, role: signupRole, email: signupEmail });
      }, 1200);
    }, 1000);
  }, [signupName, signupEmail, signupOrg, signupPw, signupConfirm, signupRole, registeredAccounts, onAuthSuccess]);

  /* ── Quick-fill from demo box ────────────────────────────── */
  const fillDemo = (account) => {
    setLoginEmail(account.email);
    setLoginPw(account.password);
    setLoginErrors({});
    setTab('login');
  };

  const pwStrength = getStrength(signupPw);

  return (
    <div className="auth-page">

      {/* ── LEFT — Hero Panel ── */}
      <div className="auth-hero-panel">
        <img src={heroImage} alt="ERP Illustration" className="auth-hero-image" />
        <div className="auth-hero-content">
          {/* Logo */}
          <div className="auth-hero-logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" rx="1.5" fill="white"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5" fill="white"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5" fill="white"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5" fill="rgba(255,255,255,0.4)"/>
            </svg>
            ERPNext
            <span className="auth-hero-logo-badge">Simulator</span>
          </div>

          {/* Tagline */}
          <h1 className="auth-hero-tagline">
            Enterprise Resource<br />Planning. Mastered.
          </h1>
          <p className="auth-hero-sub">
            A full-stack ERP simulation covering inventory setup, procurement cycles,
            credit-controlled sales, double-entry accounting, and live SQL analytics —
            built for Implementation Analysts.
          </p>

          {/* Stats */}
          <div className="auth-hero-stats">
            <div className="auth-stat">
              <span className="auth-stat-value">6+</span>
              <span className="auth-stat-label">ERP Modules</span>
            </div>
            <div className="auth-stat">
              <span className="auth-stat-value">9</span>
              <span className="auth-stat-label">DB DocTables</span>
            </div>
            <div className="auth-stat">
              <span className="auth-stat-value">4</span>
              <span className="auth-stat-label">Role Profiles</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT — Auth Form Panel ── */}
      <div className="auth-form-panel">
        <div className="auth-form-header">
          <h2 className="auth-form-title">
            {tab === 'login' ? 'Welcome back 👋' : 'Create your account'}
          </h2>
          <p className="auth-form-subtitle">
            {tab === 'login'
              ? 'Sign in to access the ERP Desk & all modules.'
              : 'Register to explore the full ERP configuration sandbox.'}
          </p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => { setTab('login'); setSuccess(''); setLoginErrors({}); }}
          >
            Log In
          </button>
          <button
            className={`auth-tab ${tab === 'signup' ? 'active' : ''}`}
            onClick={() => { setTab('signup'); setSuccess(''); setSignupErrors({}); }}
          >
            Sign Up
          </button>
        </div>

        {/* Success banner */}
        {success && (
          <div className="auth-success-banner">
            <CheckCircle size={18} /> {success}
          </div>
        )}

        {/* ════════ LOGIN FORM ════════ */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} noValidate>
            {/* Email */}
            <div className="auth-input-group">
              <label className="auth-input-label">Email Address</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><Mail size={16} /></span>
                <input
                  id="login-email"
                  type="email"
                  className={`auth-input ${loginErrors.email ? 'error' : ''}`}
                  placeholder="you@company.com"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              {loginErrors.email && (
                <div className="auth-field-error">
                  <AlertCircle size={12} /> {loginErrors.email}
                </div>
              )}
            </div>

            {/* Password */}
            <div className="auth-input-group">
              <label className="auth-input-label">Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><Lock size={16} /></span>
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  className={`auth-input ${loginErrors.password ? 'error' : ''}`}
                  placeholder="Enter your password"
                  value={loginPw}
                  onChange={e => setLoginPw(e.target.value)}
                  autoComplete="current-password"
                />
                <button type="button" className="auth-input-toggle" onClick={() => setShowPw(v => !v)}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {loginErrors.password && (
                <div className="auth-field-error">
                  <AlertCircle size={12} /> {loginErrors.password}
                </div>
              )}
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading && <span className="auth-spinner" />}
              {loading ? 'Authenticating…' : 'Sign In to ERP Desk'}
            </button>

            {/* Demo accounts box */}
            <div className="auth-demo-box">
              <div className="auth-demo-box-title">
                <Lightbulb size={12} /> Quick Demo — click to auto-fill
              </div>
              <div className="auth-demo-accounts">
                {DEMO_ACCOUNTS.map((acc, i) => (
                  <div key={i} className="auth-demo-account" style={{ cursor: 'pointer' }} onClick={() => fillDemo(acc)}>
                    <span className="auth-demo-creds">{acc.email} / {acc.password}</span>
                    <span className="auth-demo-role">{acc.role.replace(' ', '\u00A0')}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="auth-toggle-link">
              Don't have an account?
              <button type="button" onClick={() => setTab('signup')}>Sign up free</button>
            </div>
          </form>
        )}

        {/* ════════ SIGN UP FORM ════════ */}
        {tab === 'signup' && (
          <form onSubmit={handleSignup} noValidate>
            {/* Full Name */}
            <div className="auth-input-group">
              <label className="auth-input-label">Full Name</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><User size={16} /></span>
                <input
                  id="signup-name"
                  type="text"
                  className={`auth-input ${signupErrors.name ? 'error' : ''}`}
                  placeholder="Akhila Salavath"
                  value={signupName}
                  onChange={e => setSignupName(e.target.value)}
                />
              </div>
              {signupErrors.name && (
                <div className="auth-field-error"><AlertCircle size={12} /> {signupErrors.name}</div>
              )}
            </div>

            {/* Email */}
            <div className="auth-input-group">
              <label className="auth-input-label">Work Email</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><Mail size={16} /></span>
                <input
                  id="signup-email"
                  type="email"
                  className={`auth-input ${signupErrors.email ? 'error' : ''}`}
                  placeholder="akhila@company.com"
                  value={signupEmail}
                  onChange={e => setSignupEmail(e.target.value)}
                />
              </div>
              {signupErrors.email && (
                <div className="auth-field-error"><AlertCircle size={12} /> {signupErrors.email}</div>
              )}
            </div>

            {/* Organisation */}
            <div className="auth-input-group">
              <label className="auth-input-label">Organisation Name</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><Building2 size={16} /></span>
                <input
                  id="signup-org"
                  type="text"
                  className={`auth-input ${signupErrors.org ? 'error' : ''}`}
                  placeholder="My Company Pvt Ltd"
                  value={signupOrg}
                  onChange={e => setSignupOrg(e.target.value)}
                />
              </div>
              {signupErrors.org && (
                <div className="auth-field-error"><AlertCircle size={12} /> {signupErrors.org}</div>
              )}
            </div>

            {/* Role selection */}
            <div style={{ marginBottom: '6px' }}>
              <label className="auth-input-label">Select Your Role</label>
            </div>
            <div className="auth-role-grid">
              {ROLE_OPTIONS.map(({ role, icon: Icon, desc }) => (
                <div
                  key={role}
                  className={`auth-role-card ${signupRole === role ? 'selected' : ''}`}
                  onClick={() => setSignupRole(role)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <Icon size={13} style={{ color: signupRole === role ? '#1b6bfb' : '#64748b' }} />
                    <span className="auth-role-card-name">{role}</span>
                  </div>
                  <span className="auth-role-card-desc">{desc}</span>
                </div>
              ))}
            </div>

            {/* Password */}
            <div className="auth-input-group">
              <label className="auth-input-label">Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><Lock size={16} /></span>
                <input
                  id="signup-password"
                  type={showPw ? 'text' : 'password'}
                  className={`auth-input ${signupErrors.password ? 'error' : ''}`}
                  placeholder="Min. 6 characters"
                  value={signupPw}
                  onChange={e => setSignupPw(e.target.value)}
                />
                <button type="button" className="auth-input-toggle" onClick={() => setShowPw(v => !v)}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {signupPw && (
                <div className="auth-password-strength">
                  <div className="auth-strength-bar">
                    <div className="auth-strength-fill" style={{ width: `${pwStrength.pct}%`, backgroundColor: pwStrength.color }} />
                  </div>
                  <span className="auth-strength-label" style={{ color: pwStrength.color }}>{pwStrength.label}</span>
                </div>
              )}
              {signupErrors.password && (
                <div className="auth-field-error"><AlertCircle size={12} /> {signupErrors.password}</div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="auth-input-group">
              <label className="auth-input-label">Confirm Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><Lock size={16} /></span>
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  className={`auth-input ${signupErrors.confirm ? 'error' : ''}`}
                  placeholder="Re-enter password"
                  value={signupConfirm}
                  onChange={e => setSignupConfirm(e.target.value)}
                />
                <button type="button" className="auth-input-toggle" onClick={() => setShowConfirm(v => !v)}>
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {signupErrors.confirm && (
                <div className="auth-field-error"><AlertCircle size={12} /> {signupErrors.confirm}</div>
              )}
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading && <span className="auth-spinner" />}
              {loading ? 'Creating Account…' : 'Create Account & Enter ERP'}
            </button>

            <div className="auth-toggle-link">
              Already have an account?
              <button type="button" onClick={() => setTab('login')}>Log in</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
