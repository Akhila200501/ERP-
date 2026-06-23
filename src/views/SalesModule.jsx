import React, { useContext, useState } from 'react';
import { ERPContext } from '../context/ERPContext';
import { Plus, Check, FileText, ShoppingBag, Truck, AlertTriangle } from 'lucide-react';

export default function SalesModule() {
  const { 
    customers, 
    salesOrders, 
    deliveryNotes, 
    items, 
    createCustomer, 
    createSalesOrder, 
    createDeliveryNote,
    currentRole 
  } = useContext(ERPContext);

  const [activeTab, setActiveTab] = useState('sos'); // 'customers', 'sos', 'dns'
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isSOModalOpen, setIsSOModalOpen] = useState(false);

  // Customer Form State
  const [customerData, setCustomerData] = useState({
    customer_name: '',
    customer_group: 'Commercial',
    credit_limit: '5000',
    contact_email: ''
  });

  // SO Form State
  const [soCustomer, setSoCustomer] = useState('');
  const [soItems, setSoItems] = useState([]);
  const [currentItemCode, setCurrentItemCode] = useState('');
  const [currentItemQty, setCurrentItemQty] = useState(1);
  const [currentItemRate, setCurrentItemRate] = useState(0);

  const isEditor = ['System Manager', 'Sales User'].includes(currentRole);

  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (!customerData.customer_name) return alert("Customer Name is required!");
    createCustomer(customerData);
    setIsCustomerModalOpen(false);
    setCustomerData({
      customer_name: '',
      customer_group: 'Commercial',
      credit_limit: '5000',
      contact_email: ''
    });
  };

  const handleAddItemToSO = () => {
    if (!currentItemCode) return alert("Please select an item SKU!");
    const itemInfo = items.find(i => i.item_code === currentItemCode);
    if (!itemInfo) return;

    if (soItems.some(i => i.item_code === currentItemCode)) {
      return alert("Item already added to sales list!");
    }

    setSoItems(prev => [...prev, {
      item_code: currentItemCode,
      item_name: itemInfo.item_name,
      qty: parseInt(currentItemQty),
      rate: parseFloat(currentItemRate) || itemInfo.standard_rate
    }]);

    setCurrentItemCode('');
    setCurrentItemQty(1);
    setCurrentItemRate(0);
  };

  const handleCreateSO = (e) => {
    e.preventDefault();
    if (!soCustomer) return alert("Please select a customer!");
    if (soItems.length === 0) return alert("Sales list cannot be empty!");

    try {
      const order = createSalesOrder({
        customer: soCustomer,
        items: soItems
      });

      // Show safety stock warnings if generated
      if (order.warnings && order.warnings.length > 0) {
        alert(`Sales Order ${order.name} submitted successfully with warnings:\n\n` + order.warnings.join('\n'));
      } else {
        alert(`Sales Order ${order.name} submitted successfully!`);
      }

      setIsSOModalOpen(false);
      setSoCustomer('');
      setPoItems([]);
      setSoItems([]);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleShipSO = (soName) => {
    if (!isEditor) return alert("Unauthorized role privilege!");
    try {
      createDeliveryNote(soName);
      alert(`Success: Delivery Note and Sales Invoice generated! Material shipped out of warehouse and accounts receivables updated.`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleItemCodeChange = (code) => {
    setCurrentItemCode(code);
    const itemInfo = items.find(i => i.item_code === code);
    if (itemInfo) {
      setCurrentItemRate(itemInfo.standard_rate);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-section">
          <h1 className="page-title">Sales Module</h1>
          <p className="page-subtitle">Customer Registry & Order Delivery Cycle</p>
        </div>
        <div className="page-actions">
          <button 
            className="btn btn-secondary"
            onClick={() => setIsCustomerModalOpen(true)}
            disabled={!isEditor}
            title={isEditor ? "Register customer" : "Unauthorized role permissions."}
          >
            <Plus size={14} /> New Customer {!isEditor && "🔒"}
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => {
              if (customers.length === 0) return alert("Please register a customer first!");
              setIsSOModalOpen(true);
            }}
            disabled={!isEditor}
            title={isEditor ? "Draft sales order" : "Unauthorized role permissions."}
          >
            <Plus size={14} /> New Sales Order {!isEditor && "🔒"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <button 
          style={{ 
            padding: '6px 12px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            backgroundColor: activeTab === 'sos' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'sos' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('sos')}
        >
          Sales Orders ({salesOrders.length})
        </button>
        <button 
          style={{ 
            padding: '6px 12px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            backgroundColor: activeTab === 'dns' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'dns' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('dns')}
        >
          Delivery Notes ({deliveryNotes.length})
        </button>
        <button 
          style={{ 
            padding: '6px 12px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            backgroundColor: activeTab === 'customers' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'customers' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('customers')}
        >
          Customers Registry ({customers.length})
        </button>
      </div>

      {/* SALES ORDERS */}
      {activeTab === 'sos' && (
        <div className="table-container">
          {salesOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--text-light))' }}>
              No Sales Orders recorded. Click "New Sales Order" to create one.
            </div>
          ) : (
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Items Details</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {[...salesOrders].reverse().map((so, index) => (
                  <tr key={index}>
                    <td style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>{so.name}</td>
                    <td>{so.transaction_date}</td>
                    <td style={{ fontWeight: 600 }}>{so.customer}</td>
                    <td>
                      {so.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
                          {i.item_name} ({i.qty} {i.uom || 'Nos'} @ ${i.rate})
                        </div>
                      ))}
                    </td>
                    <td style={{ fontWeight: 'bold' }}>${so.grand_total}</td>
                    <td>
                      <span className={`badge ${so.status === 'Delivered' ? 'badge-success' : 'badge-submitted'}`}>
                        {so.status}
                      </span>
                    </td>
                    <td>
                      {so.status === 'Submitted' ? (
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => handleShipSO(so.name)}
                          disabled={!isEditor}
                          title={isEditor ? "Fulfill shipment and update ledgers" : "Unauthorized role permissions."}
                        >
                          <Truck size={12} /> Ship & Invoice
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'hsl(var(--success))', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                          <Check size={12} /> Shipped & Invoiced
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* DELIVERY NOTES */}
      {activeTab === 'dns' && (
        <div className="table-container">
          {deliveryNotes.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--text-light))' }}>
              No material shipments logged. Ship products from a Submitted Sales Order.
            </div>
          ) : (
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Shipment ID</th>
                  <th>Posting Date</th>
                  <th>SO Reference</th>
                  <th>Customer</th>
                  <th>Shipped Items</th>
                  <th>Value Shipped</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[...deliveryNotes].reverse().map((dn, index) => (
                  <tr key={index}>
                    <td style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>{dn.name}</td>
                    <td>{dn.posting_date}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{dn.sales_order}</td>
                    <td>{dn.customer}</td>
                    <td>
                      {dn.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '0.8rem' }}>
                          <strong>{i.item_code}</strong>: {i.qty} units
                        </div>
                      ))}
                    </td>
                    <td style={{ fontWeight: 600 }}>${dn.grand_total}</td>
                    <td><span className="badge badge-success">{dn.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* CUSTOMERS REGISTRY */}
      {activeTab === 'customers' && (
        <div className="table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Customer Name</th>
                <th>Group</th>
                <th>Credit Limit</th>
                <th>Current Outstanding</th>
                <th>Credit Exposure</th>
                <th>Contact</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, index) => {
                const exposure = c.credit_limit > 0 ? Math.min(100, Math.round((c.current_outstanding / c.credit_limit) * 100)) : 0;
                const isLimitBreached = c.current_outstanding > c.credit_limit;
                return (
                  <tr key={index}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>{c.name}</td>
                    <td style={{ fontWeight: 600 }}>{c.customer_name}</td>
                    <td><span className="badge badge-draft">{c.customer_group}</span></td>
                    <td>${c.credit_limit}</td>
                    <td style={{ fontWeight: 600, color: isLimitBreached ? 'hsl(var(--danger))' : 'inherit' }}>
                      ${c.current_outstanding}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '80px', height: '6px', backgroundColor: 'hsl(var(--border))', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ 
                            width: `${exposure}%`, 
                            height: '100%', 
                            backgroundColor: isLimitBreached ? 'hsl(var(--danger))' : exposure > 80 ? 'hsl(var(--warning))' : 'hsl(var(--success))' 
                          }}></div>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{exposure}%</span>
                      </div>
                    </td>
                    <td style={{ color: 'hsl(var(--text-muted))' }}>{c.contact_email}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CUSTOMER CREATION MODAL */}
      {isCustomerModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create Customer DocType</h3>
              <button className="close-btn" onClick={() => setIsCustomerModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddCustomer}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label>Customer Legal Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Wayne Enterprises" 
                      className="form-control"
                      value={customerData.customer_name}
                      onChange={(e) => setCustomerData({ ...customerData, customer_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Customer Group</label>
                    <select 
                      className="form-control"
                      value={customerData.customer_group}
                      onChange={(e) => setCustomerData({ ...customerData, customer_group: e.target.value })}
                    >
                      <option value="Commercial">Commercial</option>
                      <option value="Non-Profit">Non-Profit</option>
                      <option value="Individual">Individual</option>
                      <option value="Government">Government</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Credit Limit ($)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 5000" 
                      className="form-control"
                      value={customerData.credit_limit}
                      onChange={(e) => setCustomerData({ ...customerData, credit_limit: e.target.value })}
                    />
                  </div>
                  <div className="form-group form-full">
                    <label>Contact Email</label>
                    <input 
                      type="email" 
                      placeholder="billing@wayne.com" 
                      className="form-control"
                      value={customerData.contact_email}
                      onChange={(e) => setCustomerData({ ...customerData, contact_email: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsCustomerModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SALES ORDER CREATION MODAL */}
      {isSOModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h3>Create Sales Order DocType</h3>
              <button className="close-btn" onClick={() => setIsSOModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateSO}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Customer Account *</label>
                  <select 
                    className="form-control" 
                    value={soCustomer} 
                    onChange={(e) => setSoCustomer(e.target.value)}
                    required
                  >
                    <option value="">-- Select Customer --</option>
                    {customers.map((c, i) => (
                      <option key={i} value={c.customer_name}>
                        {c.customer_name} (Outstanding: ${c.current_outstanding} / Limit: ${c.credit_limit})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ 
                  backgroundColor: 'hsl(var(--bg-app))', 
                  padding: '16px', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid hsl(var(--border))',
                  marginTop: '16px',
                  marginBottom: '16px' 
                }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px', color: 'hsl(var(--text-muted))' }}>
                    Add Sales Order Line Item
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label>Select Item SKU</label>
                      <select 
                        className="form-control" 
                        value={currentItemCode}
                        onChange={(e) => handleItemCodeChange(e.target.value)}
                      >
                        <option value="">-- Choose SKU --</option>
                        {items.map((it, idx) => (
                          <option key={idx} value={it.item_code}>
                            {it.item_code} - {it.item_name} (Stock: {it.stock_qty})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label>Quantity</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        value={currentItemQty}
                        onChange={(e) => setCurrentItemQty(e.target.value)}
                        min="1"
                      />
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label>Selling Rate ($)</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        value={currentItemRate}
                        onChange={(e) => setCurrentItemRate(e.target.value)}
                        min="0"
                      />
                    </div>
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      style={{ height: '38px', padding: '0 12px' }}
                      onClick={handleAddItemToSO}
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Added Items table */}
                <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px', color: 'hsl(var(--text-muted))' }}>
                  Sales order lines:
                </div>
                <div className="table-container" style={{ margin: 0, maxHeight: '180px', overflowY: 'auto' }}>
                  {soItems.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: 'hsl(var(--text-light))', fontSize: '0.85rem' }}>
                      No line items added yet. Choose an item and click Add above.
                    </div>
                  ) : (
                    <table className="erp-table" style={{ fontSize: '0.8rem' }}>
                      <thead>
                        <tr>
                          <th>Item SKU</th>
                          <th>Qty</th>
                          <th>Selling Rate</th>
                          <th>Amount</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {soItems.map((si, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600 }}>{si.item_code}</td>
                            <td>{si.qty}</td>
                            <td>${si.rate}</td>
                            <td>${si.qty * si.rate}</td>
                            <td>
                              <button 
                                type="button" 
                                className="btn btn-danger" 
                                style={{ padding: '2px 6px', fontSize: '0.7rem' }}
                                onClick={() => setSoItems(prev => prev.filter((_, i) => i !== idx))}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div style={{ 
                  textAlign: 'right', 
                  marginTop: '12px', 
                  fontSize: '0.95rem', 
                  fontWeight: 'bold',
                  color: 'hsl(var(--text-main))' 
                }}>
                  Grand Total: ${soItems.reduce((s, i) => s + (i.qty * i.rate), 0)}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsSOModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Sales Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
