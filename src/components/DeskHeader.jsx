import React, { useContext, useState, useEffect } from 'react';
import { ERPContext } from '../context/ERPContext';
import { Search, Shield, RefreshCw } from 'lucide-react';

export default function DeskHeader({ setActiveView }) {
  const { currentRole, setCurrentRole, items, customers, vendors, salesOrders, purchaseOrders, generateSampleData, resetDatabase } = useContext(ERPContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setSearchResults([]);
      return;
    }
    
    const query = searchQuery.toLowerCase();
    const results = [];

    // Search Items
    items.forEach(item => {
      if (item.item_name.toLowerCase().includes(query) || item.item_code.toLowerCase().includes(query)) {
        results.push({ id: item.item_code, title: `${item.item_code}: ${item.item_name}`, type: 'Item', view: 'Stock' });
      }
    });

    // Search Customers
    customers.forEach(c => {
      if (c.customer_name.toLowerCase().includes(query) || c.name.toLowerCase().includes(query)) {
        results.push({ id: c.name, title: `${c.name}: ${c.customer_name}`, type: 'Customer', view: 'Sales' });
      }
    });

    // Search Vendors
    vendors.forEach(v => {
      if (v.supplier_name.toLowerCase().includes(query) || v.name.toLowerCase().includes(query)) {
        results.push({ id: v.name, title: `${v.name}: ${v.supplier_name}`, type: 'Vendor', view: 'Buying' });
      }
    });

    // Search Sales Orders
    salesOrders.forEach(so => {
      if (so.name.toLowerCase().includes(query) || so.customer.toLowerCase().includes(query)) {
        results.push({ id: so.name, title: `${so.name} (Outstanding: $${so.grand_total})`, type: 'Sales Order', view: 'Sales' });
      }
    });

    setSearchResults(results.slice(0, 5));
  }, [searchQuery, items, customers, vendors, salesOrders]);

  const handleResultClick = (result) => {
    setActiveView(result.view);
    setSearchQuery('');
    setSearchResults([]);
  };

  const getRoleUserDescription = () => {
    if (currentRole === 'System Manager') return 'Administrator';
    if (currentRole === 'Stock Manager') return 'Inventory Analyst';
    if (currentRole === 'Sales User') return 'Sales Rep';
    if (currentRole === 'Accounts User') return 'Finance Analyst';
    return 'User';
  };

  return (
    <header className="desk-header">
      <div className="header-left">
        <div className="header-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="7" height="7" rx="1.5" fill="#1b6bfb"/>
            <rect x="14" y="3" width="7" height="7" rx="1.5" fill="#1b6bfb"/>
            <rect x="3" y="14" width="7" height="7" rx="1.5" fill="#1b6bfb"/>
            <rect x="14" y="14" width="7" height="7" rx="1.5" fill="#3b82f6" fillOpacity="0.4"/>
          </svg>
          ERPNext <span className="logo-badge">Desk</span>
        </div>
      </div>

      <div className="search-bar-container">
        <Search className="search-icon" size={16} />
        <input 
          type="text" 
          placeholder="Search items, suppliers, invoices..." 
          className="search-bar" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchResults.length > 0 && (
          <div className="search-results-dropdown">
            {searchResults.map((res, index) => (
              <div 
                key={index} 
                className="search-result-item"
                onClick={() => handleResultClick(res)}
              >
                <span>{res.title}</span>
                <span className="type">{res.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="header-right">
        {/* Quick Demo Data Controls */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '6px 10px', fontSize: '0.75rem' }} 
            onClick={generateSampleData}
            title="Populate ERP database with active transactions, ledger records, and customer logs"
          >
            <RefreshCw size={12} /> Load Demo
          </button>
          <button 
            className="btn btn-danger" 
            style={{ padding: '6px 10px', fontSize: '0.75rem' }} 
            onClick={resetDatabase}
            title="Clear simulator transactions and revert to defaults"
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
            onChange={(e) => setCurrentRole(e.target.value)}
          >
            <option value="System Manager">System Manager</option>
            <option value="Stock Manager">Stock Manager</option>
            <option value="Sales User">Sales User</option>
            <option value="Accounts User">Accounts User</option>
          </select>
        </div>

        {/* User avatar / profile */}
        <div className="user-profile">
          <div className="user-avatar">
            {currentRole.charAt(0)}
          </div>
          <div className="user-details">
            <span className="user-name">{currentRole}</span>
            <span className="user-role-badge">{getRoleUserDescription()}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
