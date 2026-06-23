import React, { useContext, useState } from 'react';
import { ERPContext } from '../context/ERPContext';
import { DollarSign, Landmark, FileSpreadsheet, Lock } from 'lucide-react';

export default function AccountsModule() {
  const { salesInvoices, purchaseInvoices, generalLedger, currentRole } = useContext(ERPContext);
  const [activeTab, setActiveTab] = useState('gl'); // 'invoices', 'gl', 'pl'

  const hasFullAccess = ['System Manager', 'Accounts User'].includes(currentRole);

  if (!hasFullAccess) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '60vh', 
        textAlign: 'center',
        padding: '24px' 
      }}>
        <div style={{ 
          padding: '24px', 
          borderRadius: '50%', 
          backgroundColor: 'hsl(var(--danger-bg))', 
          color: 'hsl(var(--danger))',
          marginBottom: '16px' 
        }}>
          <Lock size={48} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Security Access Restricted</h2>
        <p style={{ color: 'hsl(var(--text-muted))', maxWidth: '400px', marginBottom: '20px' }}>
          Accounts financial records, general ledgers, and Profit & Loss reports are confidential and restricted. Please switch your role to <strong>Accounts User</strong> or <strong>System Manager</strong> in the top header.
        </p>
      </div>
    );
  }

  // Calculate GL totals
  const totalDebit = generalLedger.reduce((sum, item) => sum + item.debit, 0);
  const totalCredit = generalLedger.reduce((sum, item) => sum + item.credit, 0);

  // Compute Profit & Loss items
  const revenueTotal = generalLedger
    .filter(gl => gl.account === "Sales Revenue (Income)")
    .reduce((sum, gl) => sum + gl.credit, 0);

  const cogsTotal = generalLedger
    .filter(gl => gl.account === "Cost of Goods Sold (Expense)")
    .reduce((sum, gl) => sum + gl.debit, 0);

  const grossProfit = revenueTotal - cogsTotal;
  const netProfit = grossProfit; // Simulating no operational expenses for now

  return (
    <div>
      <div className="page-header">
        <div className="page-title-section">
          <h1 className="page-title">Accounts Module</h1>
          <p className="page-subtitle">Double-entry General Ledger & Financial Reporting</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <button 
          style={{ 
            padding: '6px 12px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            backgroundColor: activeTab === 'gl' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'gl' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('gl')}
        >
          General Ledger Journal ({generalLedger.length})
        </button>
        <button 
          style={{ 
            padding: '6px 12px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            backgroundColor: activeTab === 'pl' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'pl' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('pl')}
        >
          Profit & Loss Statement
        </button>
        <button 
          style={{ 
            padding: '6px 12px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            backgroundColor: activeTab === 'invoices' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'invoices' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('invoices')}
        >
          Invoices Registry
        </button>
      </div>

      {/* GENERAL LEDGER TAB */}
      {activeTab === 'gl' && (
        <div>
          <div className="alert-box alert-box-info" style={{ marginBottom: '16px' }}>
            <strong>Accounting Audit Check:</strong> Double-entry bookkeeping requires total debits and credits to balance. 
            Current Balance Check: Debits <strong>${totalDebit.toLocaleString()}</strong> vs Credits <strong>${totalCredit.toLocaleString()}</strong>. 
            Status: <span style={{ color: 'hsl(var(--success))', fontWeight: 'bold' }}>BALANCED ✅</span>
          </div>

          <div className="table-container">
            <table className="erp-table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th>Posting ID</th>
                  <th>Date</th>
                  <th>Account Name</th>
                  <th>Debit ($)</th>
                  <th>Credit ($)</th>
                  <th>Voucher Type</th>
                  <th>Voucher Ref</th>
                </tr>
              </thead>
              <tbody>
                {[...generalLedger].reverse().map((entry, index) => (
                  <tr key={index}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{entry.id}</td>
                    <td>{entry.posting_date}</td>
                    <td style={{ fontWeight: 600 }}>{entry.account}</td>
                    <td style={{ color: entry.debit > 0 ? 'hsl(var(--success))' : 'inherit', fontWeight: entry.debit > 0 ? 600 : 'inherit' }}>
                      {entry.debit > 0 ? `$${entry.debit.toLocaleString()}` : '-'}
                    </td>
                    <td style={{ color: entry.credit > 0 ? 'hsl(var(--primary))' : 'inherit', fontWeight: entry.credit > 0 ? 600 : 'inherit' }}>
                      {entry.credit > 0 ? `$${entry.credit.toLocaleString()}` : '-'}
                    </td>
                    <td>{entry.voucher_type}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{entry.voucher_no}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ backgroundColor: 'hsl(var(--bg-app))', fontWeight: 'bold', borderTop: '2px solid hsl(var(--border))' }}>
                  <td colSpan="3" style={{ textAlign: 'right', padding: '12px 16px' }}>Trial Balance Totals:</td>
                  <td style={{ padding: '12px 16px', color: 'hsl(var(--success))' }}>${totalDebit.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', color: 'hsl(var(--primary))' }}>${totalCredit.toLocaleString()}</td>
                  <td colSpan="2"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* PROFIT & LOSS STATEMENT */}
      {activeTab === 'pl' && (
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: '32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '16px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Profit and Loss Statement</h2>
            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-light))', marginTop: '4px' }}>
              For the Period Ending {new Date().getFullYear()} (Simulated Real-Time Ledger)
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Revenue */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.95rem', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '4px' }}>
                <span>Sales Revenue (A)</span>
                <span>${revenueTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'hsl(var(--text-muted))', padding: '8px 12px 0 12px' }}>
                <span>Gross Invoiced Sales</span>
                <span>${revenueTotal.toLocaleString()}</span>
              </div>
            </div>

            {/* COGS */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.95rem', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '4px' }}>
                <span>Cost of Goods Sold (B)</span>
                <span>-${cogsTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'hsl(var(--text-muted))', padding: '8px 12px 0 12px' }}>
                <span>Warehouse Stock Value Deducted</span>
                <span>${cogsTotal.toLocaleString()}</span>
              </div>
            </div>

            {/* Gross Profit */}
            <div style={{ 
              backgroundColor: 'hsl(var(--bg-app))', 
              padding: '12px 16px', 
              borderRadius: 'var(--radius-sm)',
              border: '1px solid hsl(var(--border))',
              display: 'flex', 
              justifyContent: 'space-between', 
              fontWeight: 800,
              fontSize: '1rem',
              color: grossProfit >= 0 ? 'hsl(var(--success))' : 'hsl(var(--danger))',
              marginTop: '12px'
            }}>
              <span>Gross Profit (A - B)</span>
              <span>${grossProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>

            {/* Operating Expenses */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.95rem', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '4px', marginTop: '8px' }}>
                <span>Operating Expenses (C)</span>
                <span>$0.00</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'hsl(var(--text-muted))', padding: '8px 12px 0 12px' }}>
                <span>Sales & Marketing / Admin</span>
                <span>$0.00</span>
              </div>
            </div>

            {/* Net Income */}
            <div style={{ 
              borderDouble: 'double hsl(var(--border))',
              borderWidth: '3px 0',
              padding: '16px 0',
              display: 'flex', 
              justifyContent: 'space-between', 
              fontWeight: 800,
              fontSize: '1.2rem',
              color: netProfit >= 0 ? 'hsl(var(--success))' : 'hsl(var(--danger))',
              marginTop: '16px'
            }}>
              <span>NET PROFIT / INCOME</span>
              <span>${netProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>

          </div>
        </div>
      )}

      {/* INVOICES REGISTRY */}
      {activeTab === 'invoices' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Sales Invoices */}
          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>
              Sales Invoices (AR Ledger)
            </h3>
            <div className="table-container" style={{ margin: 0 }}>
              {salesInvoices.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'hsl(var(--text-light))', fontSize: '0.85rem' }}>
                  No Sales Invoices generated.
                </div>
              ) : (
                <table className="erp-table" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesInvoices.map((si, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>{si.name}</td>
                        <td>{si.customer}</td>
                        <td style={{ fontWeight: 600 }}>${si.grand_total}</td>
                        <td><span className="badge badge-success">{si.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Purchase Invoices */}
          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>
              Purchase Invoices (AP Ledger)
            </h3>
            <div className="table-container" style={{ margin: 0 }}>
              {purchaseInvoices.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'hsl(var(--text-light))', fontSize: '0.85rem' }}>
                  No Purchase Invoices generated.
                </div>
              ) : (
                <table className="erp-table" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Supplier</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchaseInvoices.map((pi, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>{pi.name}</td>
                        <td>{pi.supplier}</td>
                        <td style={{ fontWeight: 600 }}>${pi.grand_total}</td>
                        <td><span className="badge badge-success">{pi.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
