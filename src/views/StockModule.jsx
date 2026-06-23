import React, { useContext, useState } from 'react';
import { ERPContext } from '../context/ERPContext';
import { Box, Plus, Eye, ListFilter } from 'lucide-react';

export default function StockModule() {
  const { items, itemGroups, stockLedger, createItem, currentRole } = useContext(ERPContext);
  const [activeTab, setActiveTab] = useState('items'); // 'items' or 'ledger'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    item_code: '',
    item_name: '',
    item_group: 'Electronics',
    uom: 'Nos',
    standard_rate: '',
    standard_buying_rate: '',
    safety_stock: '5',
    stock_qty: '0',
    description: ''
  });

  const isEditor = ['System Manager', 'Stock Manager'].includes(currentRole);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.item_name) return alert("Item Name is required!");
    try {
      createItem(formData);
      setIsModalOpen(false);
      // Reset form
      setFormData({
        item_code: '',
        item_name: '',
        item_group: 'Electronics',
        uom: 'Nos',
        standard_rate: '',
        standard_buying_rate: '',
        safety_stock: '5',
        stock_qty: '0',
        description: ''
      });
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredItems = items.filter(item => 
    item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.item_code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-title-section">
          <h1 className="page-title">Stock Module</h1>
          <p className="page-subtitle">Warehouse Inventory & SKU Configuration</p>
        </div>
        <div className="page-actions">
          <button 
            className="btn btn-secondary" 
            onClick={() => setActiveTab(activeTab === 'items' ? 'ledger' : 'items')}
          >
            {activeTab === 'items' ? 'View Stock Ledger' : 'View Item Catalog'}
          </button>
          
          <button 
            className="btn btn-primary"
            onClick={() => setIsModalOpen(true)}
            disabled={!isEditor}
            title={isEditor ? "Onboard new item SKU" : "Only System Managers and Stock Managers can create items."}
          >
            <Plus size={16} /> New Item {!isEditor && "🔒"}
          </button>
        </div>
      </div>

      {/* Tabs / Filters bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            style={{ 
              padding: '6px 12px', 
              fontSize: '0.85rem', 
              fontWeight: 600,
              backgroundColor: activeTab === 'items' ? 'hsl(var(--primary-light))' : 'transparent',
              color: activeTab === 'items' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
            onClick={() => setActiveTab('items')}
          >
            Items Catalog ({items.length})
          </button>
          <button 
            style={{ 
              padding: '6px 12px', 
              fontSize: '0.85rem', 
              fontWeight: 600,
              backgroundColor: activeTab === 'ledger' ? 'hsl(var(--primary-light))' : 'transparent',
              color: activeTab === 'ledger' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
            onClick={() => setActiveTab('ledger')}
          >
            Stock Ledger Journal ({stockLedger.length})
          </button>
        </div>
        {activeTab === 'items' && (
          <div style={{ position: 'relative', width: '220px' }}>
            <input 
              type="text" 
              placeholder="Search catalog..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: '0.8rem',
                border: '1px solid hsl(var(--border))',
                borderRadius: '4px',
                outline: 'none'
              }}
            />
          </div>
        )}
      </div>

      {activeTab === 'items' ? (
        /* Items Catalog Grid */
        <div className="table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Item Name</th>
                <th>Group</th>
                <th>Standard Rate</th>
                <th>Buying Rate</th>
                <th>Current Stock</th>
                <th>Safety Margin</th>
                <th>UOM</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item, index) => {
                const isLowStock = item.stock_qty < item.safety_stock;
                return (
                  <tr key={index}>
                    <td style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>{item.item_code}</td>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600 }}>{item.item_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-light))' }}>{item.description}</div>
                      </div>
                    </td>
                    <td><span className="badge badge-draft">{item.item_group}</span></td>
                    <td>${item.standard_rate}</td>
                    <td>${item.standard_buying_rate}</td>
                    <td style={{ fontWeight: 'bold', color: isLowStock ? 'hsl(var(--danger))' : 'inherit' }}>
                      {item.stock_qty}
                    </td>
                    <td style={{ color: 'hsl(var(--text-light))' }}>{item.safety_stock}</td>
                    <td>{item.uom}</td>
                    <td>
                      <span className={`badge ${isLowStock ? 'badge-danger' : 'badge-success'}`}>
                        {isLowStock ? 'REORDER ALERT' : 'IN STOCK'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Stock Ledger View */
        <div className="table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Ledger ID</th>
                <th>Date</th>
                <th>Item Code</th>
                <th>Voucher Type</th>
                <th>Voucher No</th>
                <th>Quantity Delta</th>
                <th>Balance Qty</th>
                <th>Valuation Rate</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              {[...stockLedger].reverse().map((entry, index) => {
                const isPositive = entry.qty_change > 0;
                return (
                  <tr key={index}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{entry.id}</td>
                    <td>{entry.posting_date}</td>
                    <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{entry.item_code}</td>
                    <td>{entry.voucher_type}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{entry.voucher_no}</td>
                    <td style={{ 
                      fontWeight: 600, 
                      color: isPositive ? 'hsl(var(--success))' : 'hsl(var(--danger))' 
                    }}>
                      {isPositive ? `+${entry.qty_change}` : entry.qty_change}
                    </td>
                    <td style={{ fontWeight: 'bold' }}>{entry.balance_qty}</td>
                    <td>${entry.valuation_rate}</td>
                    <td><span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>{entry.warehouse}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE NEW ITEM MODAL */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create Item SKU DocType</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Item Code (SKU - Auto Generated if empty)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. ITEM-006" 
                      className="form-control"
                      value={formData.item_code}
                      onChange={(e) => setFormData({ ...formData, item_code: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Item Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. USB-C Docking Station" 
                      className="form-control"
                      value={formData.item_name}
                      onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Item Group</label>
                    <select 
                      className="form-control"
                      value={formData.item_group}
                      onChange={(e) => setFormData({ ...formData, item_group: e.target.value })}
                    >
                      {itemGroups.map((g, i) => <option key={i} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Standard UOM</label>
                    <select 
                      className="form-control"
                      value={formData.uom}
                      onChange={(e) => setFormData({ ...formData, uom: e.target.value })}
                    >
                      <option value="Nos">Nos</option>
                      <option value="Kgs">Kgs</option>
                      <option value="Mtrs">Mtrs</option>
                      <option value="Boxes">Boxes</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Standard Selling Rate ($)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 120" 
                      className="form-control"
                      value={formData.standard_rate}
                      onChange={(e) => setFormData({ ...formData, standard_rate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Standard Buying Rate ($)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 80" 
                      className="form-control"
                      value={formData.standard_buying_rate}
                      onChange={(e) => setFormData({ ...formData, standard_buying_rate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Safety Stock Level</label>
                    <input 
                      type="number" 
                      placeholder="Min stock before warnings" 
                      className="form-control"
                      value={formData.safety_stock}
                      onChange={(e) => setFormData({ ...formData, safety_stock: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Initial Opening Stock Qty</label>
                    <input 
                      type="number" 
                      placeholder="Initial balance in Finished Goods" 
                      className="form-control"
                      value={formData.stock_qty}
                      onChange={(e) => setFormData({ ...formData, stock_qty: e.target.value })}
                    />
                  </div>
                  <div className="form-group form-full">
                    <label>Description</label>
                    <textarea 
                      placeholder="Enter SKU specific details..." 
                      className="form-control"
                      rows="3"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Item SKU</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
