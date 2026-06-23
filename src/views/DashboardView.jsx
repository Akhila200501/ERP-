import React, { useContext } from 'react';
import { ERPContext } from '../context/ERPContext';
import { Box, CreditCard, ShoppingCart, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function DashboardView({ setActiveView }) {
  const { 
    items, 
    customers, 
    vendors, 
    salesOrders, 
    purchaseOrders, 
    salesInvoices, 
    purchaseInvoices,
    stockLedger,
    generalLedger
  } = useContext(ERPContext);

  // Compute metrics
  const totalStockQty = items.reduce((sum, i) => sum + i.stock_qty, 0);
  const lowStockItems = items.filter(i => i.stock_qty < i.safety_stock);
  const totalSalesVal = salesInvoices.reduce((sum, i) => sum + i.grand_total, 0);
  const totalPurchaseVal = purchaseInvoices.reduce((sum, i) => sum + i.grand_total, 0);
  const netEarnings = totalSalesVal - totalPurchaseVal;

  // Active credit limit checks
  const creditBreachCustomers = customers.filter(c => c.current_outstanding > c.credit_limit * 0.8);

  // Get recent 5 stock ledgers
  const recentStockActions = [...stockLedger].reverse().slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-section">
          <h1 className="page-title">Desk Workspace</h1>
          <p className="page-subtitle">Unified Operations Hub & Analyst Dashboard</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => setActiveView('Guide')}>
            Go to training guide
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-title">
            <span>Inventory Balance</span>
            <Box size={18} style={{ color: 'hsl(var(--primary))' }} />
          </div>
          <div className="card-value">{totalStockQty}</div>
          <div className="card-subtitle">Across {items.length} registered item SKU codes</div>
        </div>

        <div className="card">
          <div className="card-title">
            <span>Sales Revenue</span>
            <TrendingUp size={18} style={{ color: 'hsl(var(--success))' }} />
          </div>
          <div className="card-value" style={{ color: 'hsl(var(--success))' }}>
            ${totalSalesVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="card-subtitle">From {salesInvoices.length} submitted invoices</div>
        </div>

        <div className="card">
          <div className="card-title">
            <span>Procurement Costs</span>
            <ShoppingCart size={18} style={{ color: 'hsl(var(--danger))' }} />
          </div>
          <div className="card-value" style={{ color: 'hsl(var(--danger))' }}>
            ${totalPurchaseVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="card-subtitle">From {purchaseInvoices.length} supplier invoices</div>
        </div>

        <div className="card">
          <div className="card-title">
            <span>Cash Position</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: netEarnings >= 0 ? 'hsl(var(--success))' : 'hsl(var(--danger))' }}>
              {netEarnings >= 0 ? 'SURPLUS' : 'DEFICIT'}
            </span>
          </div>
          <div className="card-value" style={{ color: netEarnings >= 0 ? 'hsl(var(--success))' : 'hsl(var(--danger))' }}>
            ${netEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="card-subtitle">Net margin (Sales - Purchases)</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '20px', marginTop: '24px' }}>
        
        {/* Main operations widgets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Low Safety Stock Alerts */}
          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} style={{ color: 'hsl(var(--warning))' }} />
              Reorder Alerts (Safety Stock Deficit)
            </h3>
            {lowStockItems.length === 0 ? (
              <div className="alert-box alert-box-success" style={{ margin: 0 }}>
                Inventory Health Normal: All item SKU stocks are above their configured safety margins.
              </div>
            ) : (
              <div className="table-container" style={{ margin: 0 }}>
                <table className="erp-table">
                  <thead>
                    <tr>
                      <th>Item Code</th>
                      <th>Item Name</th>
                      <th>Safety Level</th>
                      <th>Current Stock</th>
                      <th>Shortage</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockItems.map((item, index) => (
                      <tr key={index}>
                        <td style={{ fontWeight: 'bold' }}>{item.item_code}</td>
                        <td>{item.item_name}</td>
                        <td>{item.safety_stock} {item.uom}</td>
                        <td style={{ color: 'hsl(var(--danger))', fontWeight: 600 }}>{item.stock_qty} {item.uom}</td>
                        <td style={{ color: 'hsl(var(--danger))' }}>
                          -{item.safety_stock - item.stock_qty} {item.uom}
                        </td>
                        <td>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                            onClick={() => setActiveView('Buying')}
                          >
                            Procure
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Credit Limit Warnings */}
          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} style={{ color: 'hsl(var(--danger))' }} />
              Customer Credit Controls
            </h3>
            {creditBreachCustomers.length === 0 ? (
              <div className="alert-box alert-box-info" style={{ margin: 0 }}>
                Credit Compliance Safe: All active customer outstanding accounts are well within limits.
              </div>
            ) : (
              <div className="table-container" style={{ margin: 0 }}>
                <table className="erp-table">
                  <thead>
                    <tr>
                      <th>Customer ID</th>
                      <th>Name</th>
                      <th>Credit Limit</th>
                      <th>Outstanding Balance</th>
                      <th>Risk Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {creditBreachCustomers.map((c, index) => {
                      const limitBreached = c.current_outstanding > c.credit_limit;
                      return (
                        <tr key={index}>
                          <td style={{ fontWeight: 'bold' }}>{c.name}</td>
                          <td>{c.customer_name}</td>
                          <td>${c.credit_limit}</td>
                          <td style={{ color: limitBreached ? 'hsl(var(--danger))' : 'hsl(var(--warning))', fontWeight: 600 }}>
                            ${c.current_outstanding}
                          </td>
                          <td>
                            <span className={`badge ${limitBreached ? 'badge-danger' : 'badge-warning'}`}>
                              {limitBreached ? 'LIMIT BREACHED' : 'WARNING (>80%)'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Activity Feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Stock Activity Feed */}
          <div className="card" style={{ flex: 1 }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '16px', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>
              Recent Stock Ledger Actions
            </h3>
            {recentStockActions.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'hsl(var(--text-light))' }}>
                No stock transactions logged yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {recentStockActions.map((action, idx) => {
                  const isPositive = action.qty_change > 0;
                  return (
                    <div key={idx} style={{ 
                      display: 'flex', 
                      alignItems: 'flex-start', 
                      gap: '12px',
                      paddingBottom: idx !== recentStockActions.length - 1 ? '16px' : '0',
                      borderBottom: idx !== recentStockActions.length - 1 ? '1px solid hsl(var(--border))' : 'none'
                    }}>
                      <div style={{ 
                        marginTop: '2px',
                        padding: '4px',
                        borderRadius: '50%',
                        backgroundColor: isPositive ? 'hsl(var(--success-bg))' : 'hsl(var(--danger-bg))',
                        color: isPositive ? 'hsl(var(--success))' : 'hsl(var(--danger))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {isPositive ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
                      </div>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'hsl(var(--text-main))' }}>
                          {action.voucher_type} ({action.voucher_no})
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
                          SKU: <strong>{action.item_code}</strong> | Qty Change: <strong style={{ color: isPositive ? 'hsl(var(--success))' : 'hsl(var(--danger))' }}>{isPositive ? '+' : ''}{action.qty_change}</strong>
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'hsl(var(--text-light))' }}>
                          Date: {action.posting_date} | Bal: {action.balance_qty} units
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
