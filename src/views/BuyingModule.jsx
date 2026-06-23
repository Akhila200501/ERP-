import React, { useContext, useState } from 'react';
import { ERPContext } from '../context/ERPContext';
import { Plus, Check, ShoppingBag, Truck } from 'lucide-react';

export default function BuyingModule() {
  const { 
    vendors, 
    purchaseOrders, 
    purchaseReceipts, 
    items, 
    createVendor, 
    createPurchaseOrder, 
    createPurchaseReceipt,
    currentRole 
  } = useContext(ERPContext);

  const [activeTab, setActiveTab] = useState('pos'); // 'vendors', 'pos', 'receipts'
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [isPOModalOpen, setIsPOModalOpen] = useState(false);

  // Vendor Form State
  const [vendorData, setVendorData] = useState({
    supplier_name: '',
    supplier_type: 'Distributor',
    payment_terms: 'Net 30',
    contact_email: ''
  });

  // PO Form State
  const [poSupplier, setPoSupplier] = useState('');
  const [poItems, setPoItems] = useState([]);
  const [currentItemCode, setCurrentItemCode] = useState('');
  const [currentItemQty, setCurrentItemQty] = useState(1);
  const [currentItemRate, setCurrentItemRate] = useState(0);

  const isEditor = ['System Manager', 'Stock Manager', 'Accounts User'].includes(currentRole);

  const handleAddVendor = (e) => {
    e.preventDefault();
    if (!vendorData.supplier_name) return alert("Supplier Name is required!");
    createVendor(vendorData);
    setIsVendorModalOpen(false);
    setVendorData({
      supplier_name: '',
      supplier_type: 'Distributor',
      payment_terms: 'Net 30',
      contact_email: ''
    });
  };

  const handleAddItemToPO = () => {
    if (!currentItemCode) return alert("Please select an item SKU!");
    const itemInfo = items.find(i => i.item_code === currentItemCode);
    if (!itemInfo) return;

    // Check if item already added
    if (poItems.some(i => i.item_code === currentItemCode)) {
      return alert("Item already added to order list!");
    }

    setPoItems(prev => [...prev, {
      item_code: currentItemCode,
      item_name: itemInfo.item_name,
      qty: parseInt(currentItemQty),
      rate: parseFloat(currentItemRate) || itemInfo.standard_buying_rate
    }]);

    // Reset current item selections
    setCurrentItemCode('');
    setCurrentItemQty(1);
    setCurrentItemRate(0);
  };

  const handleCreatePO = (e) => {
    e.preventDefault();
    if (!poSupplier) return alert("Please select a supplier!");
    if (poItems.length === 0) return alert("Purchase order list cannot be empty!");

    try {
      createPurchaseOrder({
        supplier: poSupplier,
        items: poItems
      });
      setIsPOModalOpen(false);
      setPoSupplier('');
      setPoItems([]);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReceivePO = (poName) => {
    if (!isEditor) return alert("Unauthorized role privilege!");
    try {
      createPurchaseReceipt(poName);
      alert(`Successfully generated Purchase Receipt! Raw materials received into inventory ledger.`);
    } catch (err) {
      alert(err.message);
    }
  };

  // Pre-fill standard rate when selecting item code in modal
  const handleItemCodeChange = (code) => {
    setCurrentItemCode(code);
    const itemInfo = items.find(i => i.item_code === code);
    if (itemInfo) {
      setCurrentItemRate(itemInfo.standard_buying_rate);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-section">
          <h1 className="page-title">Buying Module</h1>
          <p className="page-subtitle">Supplier Directory & Procurement Lifecycle</p>
        </div>
        <div className="page-actions">
          <button 
            className="btn btn-secondary"
            onClick={() => setIsVendorModalOpen(true)}
            disabled={!isEditor}
            title={isEditor ? "Onboard new supplier" : "Unauthorized role permissions."}
          >
            <Plus size={14} /> New Vendor {!isEditor && "🔒"}
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => {
              if (vendors.length === 0) return alert("Please create at least one supplier vendor first!");
              setIsPOModalOpen(true);
            }}
            disabled={!isEditor}
            title={isEditor ? "Generate purchase requisition order" : "Unauthorized role permissions."}
          >
            <Plus size={14} /> New Purchase Order {!isEditor && "🔒"}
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
            backgroundColor: activeTab === 'pos' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'pos' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('pos')}
        >
          Purchase Orders ({purchaseOrders.length})
        </button>
        <button 
          style={{ 
            padding: '6px 12px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            backgroundColor: activeTab === 'receipts' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'receipts' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('receipts')}
        >
          Purchase Receipts ({purchaseReceipts.length})
        </button>
        <button 
          style={{ 
            padding: '6px 12px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            backgroundColor: activeTab === 'vendors' ? 'hsl(var(--primary-light))' : 'transparent',
            color: activeTab === 'vendors' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('vendors')}
        >
          Vendors ({vendors.length})
        </button>
      </div>

      {/* RENDER POS */}
      {activeTab === 'pos' && (
        <div className="table-container">
          {purchaseOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--text-light))' }}>
              No Purchase Orders recorded. Click "New Purchase Order" to create one.
            </div>
          ) : (
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Vendor / Supplier</th>
                  <th>Ordered Items (Qty)</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {[...purchaseOrders].reverse().map((po, index) => (
                  <tr key={index}>
                    <td style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>{po.name}</td>
                    <td>{po.transaction_date}</td>
                    <td style={{ fontWeight: 600 }}>{po.supplier}</td>
                    <td>
                      {po.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
                          {i.item_name} ({i.qty} {i.uom || 'Nos'} @ ${i.rate})
                        </div>
                      ))}
                    </td>
                    <td style={{ fontWeight: 'bold' }}>${po.grand_total}</td>
                    <td>
                      <span className={`badge ${po.status === 'Received' ? 'badge-success' : 'badge-submitted'}`}>
                        {po.status}
                      </span>
                    </td>
                    <td>
                      {po.status === 'Submitted' ? (
                        <button 
                          className="btn btn-success" 
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => handleReceivePO(po.name)}
                          disabled={!isEditor}
                          title={isEditor ? "Receive items into warehouse" : "Unauthorized role permissions."}
                        >
                          <Truck size={12} /> Receive Stock
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-light))', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Check size={12} /> Stock Received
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

      {/* RENDER RECEIPTS */}
      {activeTab === 'receipts' && (
        <div className="table-container">
          {purchaseReceipts.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--text-light))' }}>
              No material receipts logged. Receive stock from a Submitted Purchase Order.
            </div>
          ) : (
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Receipt ID</th>
                  <th>Posting Date</th>
                  <th>PO Reference</th>
                  <th>Supplier</th>
                  <th>Received Materials</th>
                  <th>Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[...purchaseReceipts].reverse().map((pr, index) => (
                  <tr key={index}>
                    <td style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>{pr.name}</td>
                    <td>{pr.posting_date}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{pr.purchase_order}</td>
                    <td>{pr.supplier}</td>
                    <td>
                      {pr.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '0.8rem' }}>
                          <strong>{i.item_code}</strong>: {i.qty} units
                        </div>
                      ))}
                    </td>
                    <td style={{ fontWeight: 600 }}>${pr.grand_total}</td>
                    <td><span className="badge badge-success">{pr.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* RENDER VENDORS */}
      {activeTab === 'vendors' && (
        <div className="table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Supplier Code</th>
                <th>Supplier Name</th>
                <th>Supplier Group</th>
                <th>Payment Terms</th>
                <th>Contact</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((v, index) => (
                <tr key={index}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>{v.name}</td>
                  <td style={{ fontWeight: 600 }}>{v.supplier_name}</td>
                  <td><span className="badge badge-draft">{v.supplier_type}</span></td>
                  <td>{v.payment_terms}</td>
                  <td style={{ color: 'hsl(var(--text-muted))' }}>{v.contact_email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* VENDOR CREATION MODAL */}
      {isVendorModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Onboard Supplier DocType</h3>
              <button className="close-btn" onClick={() => setIsVendorModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddVendor}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label>Supplier Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Pacific Components Ltd" 
                      className="form-control"
                      value={vendorData.supplier_name}
                      onChange={(e) => setVendorData({ ...vendorData, supplier_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Supplier Group / Type</label>
                    <select 
                      className="form-control"
                      value={vendorData.supplier_type}
                      onChange={(e) => setVendorData({ ...vendorData, supplier_type: e.target.value })}
                    >
                      <option value="Distributor">Distributor</option>
                      <option value="Wholesaler">Wholesaler</option>
                      <option value="Manufacturer">Manufacturer</option>
                      <option value="Services">Services</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Payment Terms</label>
                    <select 
                      className="form-control"
                      value={vendorData.payment_terms}
                      onChange={(e) => setVendorData({ ...vendorData, payment_terms: e.target.value })}
                    >
                      <option value="Net 30">Net 30</option>
                      <option value="Net 15">Net 15</option>
                      <option value="Due on Receipt">Due on Receipt</option>
                    </select>
                  </div>
                  <div className="form-group form-full">
                    <label>Contact Email</label>
                    <input 
                      type="email" 
                      placeholder="sales@pacific.com" 
                      className="form-control"
                      value={vendorData.contact_email}
                      onChange={(e) => setVendorData({ ...vendorData, contact_email: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsVendorModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Onboard Supplier</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PO CREATION MODAL */}
      {isPOModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h3>Create Purchase Order DocType</h3>
              <button className="close-btn" onClick={() => setIsPOModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreatePO}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Supplier Vendor *</label>
                  <select 
                    className="form-control" 
                    value={poSupplier} 
                    onChange={(e) => setPoSupplier(e.target.value)}
                    required
                  >
                    <option value="">-- Select Vendor --</option>
                    {vendors.map((v, i) => <option key={i} value={v.supplier_name}>{v.supplier_name}</option>)}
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
                    Add Requisition Line Item
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label>Select Item</label>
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
                      <label>Buying Rate ($)</label>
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
                      onClick={handleAddItemToPO}
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Added Items table */}
                <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px', color: 'hsl(var(--text-muted))' }}>
                  Purchase Requisition Lines:
                </div>
                <div className="table-container" style={{ margin: 0, maxHeight: '180px', overflowY: 'auto' }}>
                  {poItems.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: 'hsl(var(--text-light))', fontSize: '0.85rem' }}>
                      No line items added yet. Choose an item and click Add above.
                    </div>
                  ) : (
                    <table className="erp-table" style={{ fontSize: '0.8rem' }}>
                      <thead>
                        <tr>
                          <th>Item SKU</th>
                          <th>Qty</th>
                          <th>Purchase Rate</th>
                          <th>Amount</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {poItems.map((pi, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600 }}>{pi.item_code}</td>
                            <td>{pi.qty}</td>
                            <td>${pi.rate}</td>
                            <td>${pi.qty * pi.rate}</td>
                            <td>
                              <button 
                                type="button" 
                                className="btn btn-danger" 
                                style={{ padding: '2px 6px', fontSize: '0.7rem' }}
                                onClick={() => setPoItems(prev => prev.filter((_, i) => i !== idx))}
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
                  Grand Total: ${poItems.reduce((s, i) => s + (i.qty * i.rate), 0)}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsPOModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Purchase Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
