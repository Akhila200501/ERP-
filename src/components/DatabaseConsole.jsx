import React, { useContext, useState } from 'react';
import { ERPContext } from '../context/ERPContext';
import { Terminal, Database, Key, HelpCircle, Lock } from 'lucide-react';

export default function DatabaseConsole() {
  const { runSQL, currentRole } = useContext(ERPContext);
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM tabItem;');
  const [queryResult, setQueryResult] = useState(null);

  const hasFullAccess = currentRole === 'System Manager';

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
          Direct database query commands and console shells are restricted to database administrators. Please switch your role to <strong>System Manager</strong> in the top header.
        </p>
      </div>
    );
  }

  const handleExecute = () => {
    const result = runSQL(sqlQuery);
    setQueryResult(result);
  };

  const handleQuickQuery = (queryText) => {
    setSqlQuery(queryText);
    const result = runSQL(queryText);
    setQueryResult(result);
  };

  const renderResultTable = () => {
    if (!queryResult) return <div style={{ padding: '16px', color: 'hsl(var(--text-light))' }}>Execute query to view results...</div>;
    if (queryResult.error) {
      return <div className="sql-error">Error: {queryResult.error}</div>;
    }
    if (queryResult.length === 0) {
      return <div style={{ padding: '16px', color: 'hsl(var(--text-muted))' }}>Query completed successfully. Empty result set (0 rows).</div>;
    }

    const headers = Object.keys(queryResult[0]);

    return (
      <table className="erp-table" style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
        <thead>
          <tr>
            {headers.map((h, i) => <th key={i}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {queryResult.map((row, rIdx) => (
            <tr key={rIdx}>
              {headers.map((h, cIdx) => (
                <td key={cIdx}>{row[h] !== null ? String(row[h]) : 'NULL'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const schemaInfo = [
    { name: 'tabItem', cols: ['item_code (PK)', 'item_name', 'item_group', 'uom', 'standard_rate', 'standard_buying_rate', 'stock_qty', 'safety_stock', 'description'] },
    { name: 'tabCustomer', cols: ['name (PK)', 'customer_name', 'customer_group', 'credit_limit', 'current_outstanding', 'contact_email'] },
    { name: 'tabVendor', cols: ['name (PK)', 'supplier_name', 'supplier_type', 'payment_terms', 'contact_email'] },
    { name: 'tabSalesOrder', cols: ['name (PK)', 'customer', 'transaction_date', 'grand_total', 'status'] },
    { name: 'tabDeliveryNote', cols: ['name (PK)', 'sales_order (FK)', 'customer', 'posting_date', 'grand_total', 'status'] },
    { name: 'tabPurchaseOrder', cols: ['name (PK)', 'supplier', 'transaction_date', 'grand_total', 'status'] },
    { name: 'tabPurchaseReceipt', cols: ['name (PK)', 'purchase_order (FK)', 'supplier', 'posting_date', 'grand_total', 'status'] },
    { name: 'tabStockLedger', cols: ['id (PK)', 'posting_date', 'item_code (FK)', 'voucher_type', 'voucher_no', 'qty_change', 'balance_qty', 'valuation_rate', 'warehouse'] },
    { name: 'tabGeneralLedger', cols: ['id (PK)', 'posting_date', 'account', 'debit', 'credit', 'voucher_type', 'voucher_no'] }
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-title-section">
          <h1 className="page-title">Database Console</h1>
          <p className="page-subtitle">Simulated MariaDB / Frappe DocType Database Shell</p>
        </div>
      </div>

      <div className="sql-console">
        {/* Editor Area */}
        <div className="sql-editor-section">
          <div className="sql-editor-container">
            <div className="sql-editor-header">
              <span>SQL Shell Terminal</span>
              <button 
                className="btn btn-primary" 
                style={{ padding: '4px 12px', fontSize: '0.75rem' }} 
                onClick={handleExecute}
              >
                Execute Query (F5)
              </button>
            </div>
            <textarea 
              className="sql-textarea" 
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
            />
          </div>

          {/* Results Output */}
          <div className="sql-output-container">
            <div className="sql-output-header">
              Query Output Log
            </div>
            <div className="sql-output-body">
              {renderResultTable()}
            </div>
          </div>
        </div>

        {/* Schema Sidebar & ER model */}
        <div className="sql-schema-sidebar">
          <h3 className="schema-title">Database Schema</h3>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {schemaInfo.map((table, tIdx) => (
              <div key={tIdx} className="schema-table">
                <span 
                  className="schema-table-name"
                  onClick={() => handleQuickQuery(`SELECT * FROM ${table.name};`)}
                  title={`Run SELECT * FROM ${table.name}`}
                >
                  <Database size={10} style={{ marginRight: '4px' }} /> {table.name}
                </span>
                <ul className="schema-columns">
                  {table.cols.map((col, cIdx) => (
                    <li key={cIdx}>{col}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <h3 className="schema-title">Quick Templates</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button 
              className="btn btn-secondary" 
              style={{ fontSize: '0.7rem', padding: '6px', justifyContent: 'flex-start' }}
              onClick={() => handleQuickQuery("SELECT * FROM tabItem WHERE stock_qty < safety_stock;")}
            >
              Check low safety stocks
            </button>
            <button 
              className="btn btn-secondary" 
              style={{ fontSize: '0.7rem', padding: '6px', justifyContent: 'flex-start' }}
              onClick={() => handleQuickQuery("SELECT * FROM tabStockLedger WHERE qty_change < 0;")}
            >
              Select product shipments
            </button>
            <button 
              className="btn btn-secondary" 
              style={{ fontSize: '0.7rem', padding: '6px', justifyContent: 'flex-start' }}
              onClick={() => handleQuickQuery("SELECT * FROM tabGeneralLedger WHERE account = 'Warehouse Stock (Asset)';")}
            >
              Analyze Warehouse Ledger
            </button>
          </div>

          {/* ER Diagram Button */}
          <div style={{ borderTop: '1px solid hsl(var(--border))', paddingTop: '10px', marginTop: 'auto' }}>
            <h4 style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>
              Entity Relations
            </h4>
            <p style={{ fontSize: '0.7rem', color: 'hsl(var(--text-light))', lineHeight: 1.4 }}>
              DocTypes relate via foreign key fields (e.g. <code>tabStockLedger.item_code</code> links to <code>tabItem.item_code</code>). Click table names above to inspect fields.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
