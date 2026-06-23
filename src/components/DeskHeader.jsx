import React, { useContext, useState, useEffect } from 'react';
import { ERPContext } from '../context/ERPContext';
import { Search, Shield, RefreshCw, LogOut } from 'lucide-react';

export default function DeskHeader({ setActiveView, currentUser, onLogout }) {
  const {
    currentRole, setCurrentRole,
    items, customers, vendors, salesOrders,
    generateSampleData, resetDatabase
  } = useContext(ERPContext);

  const [searchQuery, setSearchQuery]   = useState('');
  const [searchResults, setSearchResults] = useState([]);

  /* ── Live search across DocTypes ─── */
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const q = searchQuery.toLowerCase();
    const results = [];

    items.forEach(item => {
      if (item.item_name.toLowerCase().includes(q) || item.item_code.toLowerCase().includes(q))
        results.push({ id: item.item_code, title: `${item.item_code}: ${item.item_name}`, type: 'Item', view: 'Stock' });
    });
    customers.forEach(c => {
      if (c.customer_name.toLowerCase().includes(q) || c.name.toLowerCase().includes(q))
        results.push({ id: c.name, title: `${c.name}: ${c.customer_name}`, type: 'Customer', view: 'Sales' });
    });
    vendors.forEach(v => {
      if (v.supplier_name.toLowerCase().includes(q) || v.name.toLowerCase().includes(q))
        results.push({ id: v.name, title: `${v.name}: ${v.supplier_name}`, type: 'Vendor', view: 'Buying' });
    });
    salesOrders.forEach(so => {
      if (so.name.toLowerCase().includes(q) || so.customer.toLowerCase().includes(q))
        results.push({ id: so.name, title: `${so.name} — $${so.grand_total}`, type: 'Sales Order', view: 'Sales' });
    });

    setSearchResults(results.slice(0, 5));
  }, [searchQuery, items, customers, vendors, salesOrders]);

  const handleResultClick = (res) => {
    setActiveView(res.view);
    setSearchQuery('');
    setSearchResults([]);
  };

  const getRoleDesc = () => {
    if (currentRole === 'System Manager') return 'Administrator';
    if (currentRole === 'Stock Manager')  return 'Inventory Analyst';
    if (currentRole === 'Sales User')     return 'Sales Rep';
    if (currentRole === 'Accounts User')  return 'Finance Analyst';
    return 'User';
  };

  /* Derive display name: prefer logged-in user's name */
  const displayName  = currentUser?.name  || currentRole;
  const displayEmail = currentUser?.email || '';
  const avatarLetter = displayName.charAt(0).toUpperCase();

  return (
    <header className="desk-header">
      {/* Logo */}
      <div className="header-left">
        <div className="header-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="3"  y="3"  width="7" height="7" rx="1.5" fill="#1b6bfb"/>
            <rect x="14" y="3"  width="7" height="7" rx="1.5" fill="#1b6bfb"/>
            <rect x="3"  y="14" width="7" height="7" rx="1.5" fill="#1b6bfb"/>
            <rect x="14" y="14" width="7" height="7" rx="1.5" fill="#3b82f6" fillOpacity="0.4"/>
          </svg>
          ERPNext <span className="logo-badge">Desk</span>
        </div>
      </div>

      {/* Search */}
      <div className="search-bar-container">
        <Search className="search-icon" size={16} />
        <input
          type="text"
          placeholder="Search items, suppliers, invoices…"
          className="search-bar"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        {searchResults.length > 0 && (
          <div className="search-results-dropdown">
            {searchResults.map((res, i) => (
              <div key={i} className="search-result-item" onClick={() => handleResultClick(res)}>
                <span>{res.title}</span>
                <span className="type">{res.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right controls */}
      <div className="header-right">
        {/* Demo data buttons */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn btn-secondary"
            style={{ padding: '6px 10px', fontSize: '0.75rem' }}
            onClick={generateSampleData}
            title="Populate ERP with active transactions and ledger records"
          >
            <RefreshCw size={12} /> Load Demo
          </button>
          <button
            className="btn btn-danger"
            style={{ padding: '6px 10px', fontSize: '0.75rem' }}
            onClick={resetDatabase}
            title="Reset all transactions to defaults"
          >
            Reset
          </button>
        </div>

        {/* Role Switcher */}
        <div className="role-switcher-container">
          <Shield size={14} style={{ color: 'hsl(var(--primary))' }} />
          <label htmlFor="role-select">Role:</label>
          <select
            id="role-select"
            className="role-select"
            value={currentRole}
            onChange={e => setCurrentRole(e.target.value)}
          >
            <option value="System Manager">System Manager</option>
            <option value="Stock Manager">Stock Manager</option>
            <option value="Sales User">Sales User</option>
            <option value="Accounts User">Accounts User</option>
          </select>
        </div>

        {/* User profile + Logout */}
        <div className="user-profile" style={{ gap: '10px' }}>
          <div className="user-avatar">{avatarLetter}</div>
          <div className="user-details">
            <span className="user-name">{displayName}</span>
            <span className="user-role-badge">{displayEmail || getRoleDesc()}</span>
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              title="Sign out"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'hsl(var(--text-light))',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
                borderRadius: '4px',
                transition: 'color 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'hsl(var(--danger))'}
              onMouseLeave={e => e.currentTarget.style.color = 'hsl(var(--text-light))'}
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
