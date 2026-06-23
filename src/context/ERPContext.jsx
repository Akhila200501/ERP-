import React, { createContext, useState, useEffect } from 'react';

export const ERPContext = createContext();

const INITIAL_ITEM_GROUPS = ["Electronics", "Office Supplies", "Raw Materials", "Services"];

const INITIAL_ITEMS = [
  { item_code: "ITEM-001", item_name: "Intel Core i7 Processor", item_group: "Electronics", uom: "Nos", standard_rate: 320, standard_buying_rate: 250, stock_qty: 45, safety_stock: 10, description: "12th Gen High performance CPU" },
  { item_code: "ITEM-002", item_name: "Dell 27-inch 4K Monitor", item_group: "Electronics", uom: "Nos", standard_rate: 450, standard_buying_rate: 350, stock_qty: 12, safety_stock: 5, description: "IPS UltraSharp Professional Display" },
  { item_code: "ITEM-003", item_name: "Mechanical Keyboard", item_group: "Office Supplies", uom: "Nos", standard_rate: 85, standard_buying_rate: 55, stock_qty: 4, safety_stock: 8, description: "Tactile brown switches with RGB" },
  { item_code: "ITEM-004", item_name: "Ergonomic Office Chair", item_group: "Office Supplies", uom: "Nos", standard_rate: 180, standard_buying_rate: 120, stock_qty: 15, safety_stock: 3, description: "High-back mesh chair with lumbar support" },
  { item_code: "ITEM-005", item_name: "HDMI 2.1 Cable (2m)", item_group: "Electronics", uom: "Nos", standard_rate: 15, standard_buying_rate: 8, stock_qty: 120, safety_stock: 20, description: "High speed 8K video transmission cable" }
];

const INITIAL_CUSTOMERS = [
  { name: "CUST-001", customer_name: "Acme Corporation", customer_group: "Commercial", credit_limit: 5000, current_outstanding: 0, contact_email: "billing@acme.com" },
  { name: "CUST-002", customer_name: "Wayne Enterprises", customer_group: "Non-Profit", credit_limit: 15000, current_outstanding: 0, contact_email: "procurement@wayne.com" },
  { name: "CUST-003", customer_name: "Stark Industries", customer_group: "Commercial", credit_limit: 25000, current_outstanding: 0, contact_email: "finance@stark.com" },
  { name: "CUST-004", customer_name: "John Doe (Retail)", customer_group: "Individual", credit_limit: 500, current_outstanding: 0, contact_email: "johndoe@gmail.com" }
];

const INITIAL_VENDORS = [
  { name: "VEND-001", supplier_name: "Global Chip Distributors", supplier_type: "Distributor", payment_terms: "Net 30", contact_email: "sales@globalchips.com" },
  { name: "VEND-002", supplier_name: "Office World Wholesale", supplier_type: "Wholesaler", payment_terms: "Net 15", contact_email: "support@officeworld.com" },
  { name: "VEND-003", supplier_name: "Astra Logistics Ltd", supplier_type: "Services", payment_terms: "Due on Receipt", contact_email: "invoices@astralogistics.com" }
];

export const ERPProvider = ({ children }) => {
  const [currentRole, setCurrentRole] = useState("System Manager"); // Options: System Manager, Stock Manager, Sales User, Accounts User
  const [itemGroups, setItemGroups] = useState(INITIAL_ITEM_GROUPS);
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [vendors, setVendors] = useState(INITIAL_VENDORS);

  // Transactions State
  const [salesOrders, setSalesOrders] = useState([]);
  const [deliveryNotes, setDeliveryNotes] = useState([]);
  const [salesInvoices, setSalesInvoices] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [purchaseReceipts, setPurchaseReceipts] = useState([]);
  const [purchaseInvoices, setPurchaseInvoices] = useState([]);
  
  // Ledgers State
  const [stockLedger, setStockLedger] = useState([]);
  const [generalLedger, setGeneralLedger] = useState([]);

  // Analyst checklist progress state
  const [exercises, setExercises] = useState([
    {
      id: 1,
      title: "Inventory Configuration",
      description: "Create a new item in the Stock module with safety levels set.",
      instruction: "Add an Item with Item Code: `ITEM-006`, Name: `USB-C Docking Station`, Group: `Electronics`, Standard Rate: `120`, Buying Rate: `80`, Initial Stock: `10`, Safety Stock: `15`.",
      completed: false,
      validation: (context) => {
        const item = context.items.find(i => i.item_code === "ITEM-006");
        return !!item && parseInt(item.safety_stock) === 15 && parseInt(item.stock_qty) === 10;
      }
    },
    {
      id: 2,
      title: "Supplier Onboarding",
      description: "Onboard a new supplier to enable the purchasing cycle.",
      instruction: "Add a Vendor with Supplier Name: `Pacific Components Ltd`, Supplier Type: `Distributor`, Payment Terms: `Net 30`, Contact Email: `sales@pacific.com`.",
      completed: false,
      validation: (context) => {
        return context.vendors.some(v => v.supplier_name === "Pacific Components Ltd");
      }
    },
    {
      id: 3,
      title: "Procurement Cycle",
      description: "Create a Purchase Order and receive stock through a Purchase Receipt.",
      instruction: "1. Create a Purchase Order selecting supplier `Pacific Components Ltd` (or any vendor) and adding item `ITEM-006` with Quantity `20`.\n2. Submit the Purchase Order.\n3. Create and Submit a Purchase Receipt for this PO. Confirm that your inventory of `ITEM-006` increases by 20 units in the Stock Ledger.",
      completed: false,
      validation: (context) => {
        // Must have a purchase receipt with quantity received
        const hasReceipt = context.purchaseReceipts.some(r => r.status === "Submitted" && r.items.some(i => i.item_code === "ITEM-006" && parseInt(i.qty) === 20));
        const item = context.items.find(i => i.item_code === "ITEM-006");
        return hasReceipt && item && item.stock_qty >= 30; // 10 initial + 20 received
      }
    },
    {
      id: 4,
      title: "Sales Cycle & Credit Controls",
      description: "Submit a Delivery Note for a Sales Order, verifying stock reductions.",
      instruction: "1. Create a Sales Order for customer `Wayne Enterprises` selecting `ITEM-001` with Quantity: `5`.\n2. Submit the Sales Order.\n3. Create and Submit a Delivery Note for this Sales Order. Check the Stock Ledger to verify 5 items were deducted, and verify a Sales Invoice is created to log Accounts Receivable.",
      completed: false,
      validation: (context) => {
        const hasDelivery = context.deliveryNotes.some(dn => dn.status === "Submitted" && dn.items.some(i => i.item_code === "ITEM-001" && parseInt(i.qty) === 5));
        const hasInvoice = context.salesInvoices.some(si => si.status === "Submitted");
        return hasDelivery && hasInvoice;
      }
    }
  ]);

  // Initial Stock Ledger setups based on initial stock levels
  useEffect(() => {
    if (stockLedger.length === 0) {
      const initialEntries = INITIAL_ITEMS.map((item, idx) => ({
        id: `SL-${1000 + idx}`,
        posting_date: new Date().toISOString().split('T')[0],
        item_code: item.item_code,
        voucher_type: "Stock Entry",
        voucher_no: "INIT-ENTRY-001",
        qty_change: item.stock_qty,
        balance_qty: item.stock_qty,
        warehouse: "Finished Goods Store",
        valuation_rate: item.standard_buying_rate
      }));
      setStockLedger(initialEntries);

      // Initial GL entries to balance opening stock
      // Total value = sum of initial_stock * standard_buying_rate
      let totalValue = INITIAL_ITEMS.reduce((sum, item) => sum + (item.stock_qty * item.standard_buying_rate), 0);
      setGeneralLedger([
        {
          id: "GL-1000",
          posting_date: new Date().toISOString().split('T')[0],
          account: "Warehouse Stock (Asset)",
          debit: totalValue,
          credit: 0,
          voucher_type: "Opening Entry",
          voucher_no: "OPEN-001"
        },
        {
          id: "GL-1001",
          posting_date: new Date().toISOString().split('T')[0],
          account: "Temporary Opening Capital",
          debit: 0,
          credit: totalValue,
          voucher_type: "Opening Entry",
          voucher_no: "OPEN-001"
        }
      ]);
    }
  }, []);

  // Validation function for active exercises
  useEffect(() => {
    setExercises(prev => prev.map(ex => {
      if (!ex.completed && ex.validation({ items, customers, vendors, salesOrders, deliveryNotes, salesInvoices, purchaseOrders, purchaseReceipts, stockLedger, generalLedger })) {
        return { ...ex, completed: true };
      }
      return ex;
    }));
  }, [items, customers, vendors, salesOrders, deliveryNotes, salesInvoices, purchaseOrders, purchaseReceipts, stockLedger, generalLedger]);

  // --- BUSINESS LOGIC OPERATIONS ---

  // 1. Stock / Items
  const createItem = (newItem) => {
    const itemCode = newItem.item_code || `ITEM-00${items.length + 1}`;
    const rate = parseFloat(newItem.standard_rate) || 0;
    const buyingRate = parseFloat(newItem.standard_buying_rate) || 0;
    const stock = parseInt(newItem.stock_qty) || 0;
    const safety = parseInt(newItem.safety_stock) || 0;

    const formattedItem = {
      item_code: itemCode,
      item_name: newItem.item_name,
      item_group: newItem.item_group || "Electronics",
      uom: newItem.uom || "Nos",
      standard_rate: rate,
      standard_buying_rate: buyingRate,
      stock_qty: stock,
      safety_stock: safety,
      description: newItem.description || ""
    };

    setItems(prev => [...prev, formattedItem]);

    // If initial stock was provided, create stock ledger and ledger balance entries
    if (stock > 0) {
      const postingDate = new Date().toISOString().split('T')[0];
      const entryId = `SL-${1000 + stockLedger.length}`;
      setStockLedger(prev => [...prev, {
        id: entryId,
        posting_date: postingDate,
        item_code: itemCode,
        voucher_type: "Stock Entry",
        voucher_no: `STE-${1000 + stockLedger.length}`,
        qty_change: stock,
        balance_qty: stock,
        warehouse: "Finished Goods Store",
        valuation_rate: buyingRate
      }]);

      const value = stock * buyingRate;
      setGeneralLedger(prev => [
        ...prev,
        {
          id: `GL-${1000 + generalLedger.length}`,
          posting_date: postingDate,
          account: "Warehouse Stock (Asset)",
          debit: value,
          credit: 0,
          voucher_type: "Stock Entry",
          voucher_no: `STE-${1000 + stockLedger.length}`
        },
        {
          id: `GL-${1000 + generalLedger.length + 1}`,
          posting_date: postingDate,
          account: "Stock Adjustment Reserve (Equity)",
          debit: 0,
          credit: value,
          voucher_type: "Stock Entry",
          voucher_no: `STE-${1000 + stockLedger.length}`
        }
      ]);
    }
  };

  // 2. Customers
  const createCustomer = (newCustomer) => {
    const custId = `CUST-00${customers.length + 1}`;
    setCustomers(prev => [...prev, {
      name: custId,
      customer_name: newCustomer.customer_name,
      customer_group: newCustomer.customer_group || "Commercial",
      credit_limit: parseFloat(newCustomer.credit_limit) || 1000,
      current_outstanding: 0,
      contact_email: newCustomer.contact_email || ""
    }]);
  };

  // 3. Vendors
  const createVendor = (newVendor) => {
    const vendId = `VEND-00${vendors.length + 1}`;
    setVendors(prev => [...prev, {
      name: vendId,
      supplier_name: newVendor.supplier_name,
      supplier_type: newVendor.supplier_type || "Distributor",
      payment_terms: newVendor.payment_terms || "Net 30",
      contact_email: newVendor.contact_email || ""
    }]);
  };

  // 4. Sales Workflow
  const createSalesOrder = (soData) => {
    // Validate Credit Limit
    const customer = customers.find(c => c.customer_name === soData.customer);
    const grandTotal = soData.items.reduce((sum, i) => sum + (parseFloat(i.qty) * parseFloat(i.rate)), 0);
    
    if (customer && (customer.current_outstanding + grandTotal > customer.credit_limit)) {
      throw new Error(`Credit Limit Exceeded! Customer '${soData.customer}' has credit limit of $${customer.credit_limit}. Outstanding balance of $${customer.current_outstanding} + order total $${grandTotal} violates credit limit policy.`);
    }

    // Safety Stock Check - Warnings only, matching standard ERPNext logic
    const warnings = [];
    soData.items.forEach(soItem => {
      const match = items.find(i => i.item_code === soItem.item_code);
      if (match && (match.stock_qty - soItem.qty < match.safety_stock)) {
        warnings.push(`Warning: Item '${soItem.item_code}' will fall below its configured Safety Stock level of ${match.safety_stock} units. Current stock: ${match.stock_qty}.`);
      }
    });

    const newSO = {
      name: `SO-${1000 + salesOrders.length}`,
      customer: soData.customer,
      transaction_date: new Date().toISOString().split('T')[0],
      items: soData.items,
      grand_total: grandTotal,
      status: "Submitted",
      warnings: warnings
    };

    setSalesOrders(prev => [...prev, newSO]);
    return newSO;
  };

  const createDeliveryNote = (soName) => {
    const so = salesOrders.find(s => s.name === soName);
    if (!so) throw new Error("Sales Order not found.");
    if (so.status === "Delivered") throw new Error("This Sales Order is already delivered.");

    // Check actual physical stock availability
    so.items.forEach(soItem => {
      const match = items.find(i => i.item_code === soItem.item_code);
      if (!match || match.stock_qty < soItem.qty) {
        throw new Error(`Insufficient Stock! Cannot deliver '${soItem.item_code}'. Required: ${soItem.qty}, Available: ${match ? match.stock_qty : 0}.`);
      }
    });

    const dnName = `DN-${1000 + deliveryNotes.length}`;
    const postingDate = new Date().toISOString().split('T')[0];

    // 1. Deduct Stock Levels and write to Stock Ledger
    const updatedItems = items.map(origItem => {
      const orderItem = so.items.find(i => i.item_code === origItem.item_code);
      if (orderItem) {
        const newQty = origItem.stock_qty - orderItem.qty;
        
        // Write to Stock Ledger
        setStockLedger(prev => [...prev, {
          id: `SL-${1000 + stockLedger.length + prev.length}`,
          posting_date: postingDate,
          item_code: origItem.item_code,
          voucher_type: "Delivery Note",
          voucher_no: dnName,
          qty_change: -orderItem.qty,
          balance_qty: newQty,
          warehouse: "Finished Goods Store",
          valuation_rate: origItem.standard_buying_rate
        }]);

        return { ...origItem, stock_qty: newQty };
      }
      return origItem;
    });

    setItems(updatedItems);

    const newDN = {
      name: dnName,
      sales_order: soName,
      customer: so.customer,
      posting_date: postingDate,
      items: so.items,
      grand_total: so.grand_total,
      status: "Submitted"
    };

    setDeliveryNotes(prev => [...prev, newDN]);

    // Update Sales Order Status
    setSalesOrders(prev => prev.map(s => s.name === soName ? { ...s, status: "Delivered" } : s));

    // 2. Automate creation of Sales Invoice (accounting flow)
    const sinvName = `SINV-${1000 + salesInvoices.length}`;
    const costOfGoodsSold = so.items.reduce((sum, orderItem) => {
      const itemDef = items.find(i => i.item_code === orderItem.item_code);
      const buyRate = itemDef ? itemDef.standard_buying_rate : 0;
      return sum + (orderItem.qty * buyRate);
    }, 0);

    const newInvoice = {
      name: sinvName,
      customer: so.customer,
      posting_date: postingDate,
      items: so.items,
      grand_total: so.grand_total,
      cost_of_goods_sold: costOfGoodsSold,
      status: "Submitted"
    };

    setSalesInvoices(prev => [...prev, newInvoice]);

    // Update Customer outstanding balance
    setCustomers(prev => prev.map(c => c.customer_name === so.customer ? { ...c, current_outstanding: c.current_outstanding + so.grand_total } : c));

    // Post to General Ledger
    // Debit Accounts Receivable (Asset) | Credit Sales Revenue (Income)
    // Debit COGS (Expense)              | Credit Stock Asset (Asset)
    setGeneralLedger(prev => [
      ...prev,
      {
        id: `GL-${2000 + prev.length}`,
        posting_date: postingDate,
        account: "Accounts Receivable (Asset)",
        debit: so.grand_total,
        credit: 0,
        voucher_type: "Sales Invoice",
        voucher_no: sinvName
      },
      {
        id: `GL-${2000 + prev.length + 1}`,
        posting_date: postingDate,
        account: "Sales Revenue (Income)",
        debit: 0,
        credit: so.grand_total,
        voucher_type: "Sales Invoice",
        voucher_no: sinvName
      },
      {
        id: `GL-${2000 + prev.length + 2}`,
        posting_date: postingDate,
        account: "Cost of Goods Sold (Expense)",
        debit: costOfGoodsSold,
        credit: 0,
        voucher_type: "Sales Invoice",
        voucher_no: sinvName
      },
      {
        id: `GL-${2000 + prev.length + 3}`,
        posting_date: postingDate,
        account: "Warehouse Stock (Asset)",
        debit: 0,
        credit: costOfGoodsSold,
        voucher_type: "Sales Invoice",
        voucher_no: sinvName
      }
    ]);

    return newDN;
  };

  // 5. Purchase Workflow (Procurement Cycle)
  const createPurchaseOrder = (poData) => {
    const total = poData.items.reduce((sum, i) => sum + (parseFloat(i.qty) * parseFloat(i.rate)), 0);
    const newPO = {
      name: `PO-${1000 + purchaseOrders.length}`,
      supplier: poData.supplier,
      transaction_date: new Date().toISOString().split('T')[0],
      items: poData.items,
      grand_total: total,
      status: "Submitted"
    };
    setPurchaseOrders(prev => [...prev, newPO]);
    return newPO;
  };

  const createPurchaseReceipt = (poName) => {
    const po = purchaseOrders.find(p => p.name === poName);
    if (!po) throw new Error("Purchase Order not found.");
    if (po.status === "Received") throw new Error("This Purchase Order is already received.");

    const prName = `PR-${1000 + purchaseReceipts.length}`;
    const postingDate = new Date().toISOString().split('T')[0];

    // 1. Add Stock Levels and write to Stock Ledger
    const updatedItems = items.map(origItem => {
      const orderItem = po.items.find(i => i.item_code === origItem.item_code);
      if (orderItem) {
        const newQty = origItem.stock_qty + orderItem.qty;

        // Write to Stock Ledger
        setStockLedger(prev => [...prev, {
          id: `SL-${1000 + stockLedger.length + prev.length}`,
          posting_date: postingDate,
          item_code: origItem.item_code,
          voucher_type: "Purchase Receipt",
          voucher_no: prName,
          qty_change: orderItem.qty,
          balance_qty: newQty,
          warehouse: "Finished Goods Store",
          valuation_rate: orderItem.rate // Update based on purchase rate
        }]);

        // Dynamically update buying rate in catalog based on recent purchase rate
        return { 
          ...origItem, 
          stock_qty: newQty,
          standard_buying_rate: orderItem.rate 
        };
      }
      return origItem;
    });

    setItems(updatedItems);

    const newPR = {
      name: prName,
      purchase_order: poName,
      supplier: po.supplier,
      posting_date: postingDate,
      items: po.items,
      grand_total: po.grand_total,
      status: "Submitted"
    };

    setPurchaseReceipts(prev => [...prev, newPR]);

    // Update Purchase Order Status
    setPurchaseOrders(prev => prev.map(p => p.name === poName ? { ...p, status: "Received" } : p));

    // 2. Automate creation of Purchase Invoice (accounts payable flow)
    const pinvName = `PINV-${1000 + purchaseInvoices.length}`;
    const newInvoice = {
      name: pinvName,
      supplier: po.supplier,
      posting_date: postingDate,
      items: po.items,
      grand_total: po.grand_total,
      status: "Submitted"
    };

    setPurchaseInvoices(prev => [...prev, newInvoice]);

    // Post to General Ledger
    // Debit Warehouse Stock (Asset) | Credit Accounts Payable (Liability)
    setGeneralLedger(prev => [
      ...prev,
      {
        id: `GL-${3000 + prev.length}`,
        posting_date: postingDate,
        account: "Warehouse Stock (Asset)",
        debit: po.grand_total,
        credit: 0,
        voucher_type: "Purchase Invoice",
        voucher_no: pinvName
      },
      {
        id: `GL-${3000 + prev.length + 1}`,
        posting_date: postingDate,
        account: "Accounts Payable (Liability)",
        debit: 0,
        credit: po.grand_total,
        voucher_type: "Purchase Invoice",
        voucher_no: pinvName
      }
    ]);

    return newPR;
  };

  // --- LIVE SQL CONSOLE ENGINE ---
  const runSQL = (sqlText) => {
    try {
      const cleanSql = sqlText.trim().replace(/;+$/, "");
      const selectRegex = /SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?/i;
      
      const match = cleanSql.match(selectRegex);
      if (!match) {
        throw new Error("Syntax Error: Only simple SELECT queries are supported in this simulator context (e.g. `SELECT * FROM tabItem` or `SELECT item_code, stock_qty FROM tabItem WHERE stock_qty < safety_stock`).");
      }

      const [, fieldsStr, tableName, whereStr] = match;
      
      // Map mock DB table names
      let dbSource = [];
      const lowerTable = tableName.toLowerCase();
      
      if (lowerTable === 'tabitem') {
        dbSource = items;
      } else if (lowerTable === 'tabcustomer') {
        dbSource = customers;
      } else if (lowerTable === 'tabvendor') {
        dbSource = vendors;
      } else if (lowerTable === 'tabsalesorder') {
        dbSource = salesOrders;
      } else if (lowerTable === 'tabdeliverynote') {
        dbSource = deliveryNotes;
      } else if (lowerTable === 'tabpurchaseorder') {
        dbSource = purchaseOrders;
      } else if (lowerTable === 'tabpurchasereceipt') {
        dbSource = purchaseReceipts;
      } else if (lowerTable === 'tabstockledger') {
        dbSource = stockLedger;
      } else if (lowerTable === 'tabgeneralledger') {
        dbSource = generalLedger;
      } else {
        throw new Error(`Table '${tableName}' not found. Please refer to Schema sidebar for valid DocType tables.`);
      }

      // Filter rows based on WHERE clause (simple evaluator)
      let filteredRows = [...dbSource];
      if (whereStr) {
        const parts = whereStr.split(/\s*(=|<|>)\s*/);
        if (parts.length === 3) {
          const field = parts[0].trim();
          const operator = parts[1];
          let val = parts[2].trim().replace(/^['"]|['"]$/g, ""); // Strip quotes

          filteredRows = filteredRows.filter(row => {
            let rowVal = row[field];
            if (rowVal === undefined) return false;
            
            // Cast to numbers if comparing numbers
            const parsedRowVal = parseFloat(rowVal);
            const parsedVal = parseFloat(val);
            if (!isNaN(parsedRowVal) && !isNaN(parsedVal)) {
              if (operator === '=') return parsedRowVal === parsedVal;
              if (operator === '<') return parsedRowVal < parsedVal;
              if (operator === '>') return parsedRowVal > parsedVal;
            } else {
              if (operator === '=') return String(rowVal).toLowerCase() === String(val).toLowerCase();
            }
            return false;
          });
        } else {
          // If we see safety_stock checks or stock_qty < safety_stock
          if (whereStr.includes('stock_qty < safety_stock')) {
            filteredRows = filteredRows.filter(row => row.stock_qty < row.safety_stock);
          } else {
            throw new Error(`Unsupported WHERE clause structure: '${whereStr}'. Simulator supports simple expressions like 'stock_qty < safety_stock' or 'field = value' or 'field < value'.`);
          }
        }
      }

      // Select Columns
      if (fieldsStr.trim() === '*') {
        return filteredRows;
      } else {
        const columns = fieldsStr.split(',').map(c => c.trim());
        return filteredRows.map(row => {
          let project = {};
          columns.forEach(col => {
            project[col] = row[col] !== undefined ? row[col] : null;
          });
          return project;
        });
      }
    } catch (err) {
      return { error: err.message };
    }
  };

  // --- GENERATE MOCK INDUSTRY DATA ---
  const generateSampleData = () => {
    // Reset to base and inject multiple cycles
    // Cycle A: Purchases to build stock
    const po1 = createPurchaseOrder({
      supplier: "Global Chip Distributors",
      items: [
        { item_code: "ITEM-001", item_name: "Intel Core i7 Processor", qty: 25, rate: 250 },
        { item_code: "ITEM-002", item_name: "Dell 27-inch 4K Monitor", qty: 10, rate: 350 }
      ]
    });
    createPurchaseReceipt(po1.name);

    // Cycle B: Sales
    const so1 = createSalesOrder({
      customer: "Acme Corporation",
      items: [
        { item_code: "ITEM-001", item_name: "Intel Core i7 Processor", qty: 8, rate: 320 },
        { item_code: "ITEM-003", item_name: "Mechanical Keyboard", qty: 2, rate: 85 }
      ]
    });
    createDeliveryNote(so1.name);

    // Cycle C: Big order for Stark Industries
    const so2 = createSalesOrder({
      customer: "Stark Industries",
      items: [
        { item_code: "ITEM-002", item_name: "Dell 27-inch 4K Monitor", qty: 4, rate: 450 },
        { item_code: "ITEM-004", item_name: "Ergonomic Office Chair", qty: 3, rate: 180 }
      ]
    });
    createDeliveryNote(so2.name);
  };

  const resetDatabase = () => {
    setItemGroups(INITIAL_ITEM_GROUPS);
    setItems(INITIAL_ITEMS);
    setCustomers(INITIAL_CUSTOMERS);
    setVendors(INITIAL_VENDORS);
    setSalesOrders([]);
    setDeliveryNotes([]);
    setSalesInvoices([]);
    setPurchaseOrders([]);
    setPurchaseReceipts([]);
    setPurchaseInvoices([]);
    setStockLedger([]);
    setGeneralLedger([]);
    setExercises(prev => prev.map(ex => ({ ...ex, completed: false })));

    // Reinitialize Stock opening balance
    const initialEntries = INITIAL_ITEMS.map((item, idx) => ({
      id: `SL-${1000 + idx}`,
      posting_date: new Date().toISOString().split('T')[0],
      item_code: item.item_code,
      voucher_type: "Stock Entry",
      voucher_no: "INIT-ENTRY-001",
      qty_change: item.stock_qty,
      balance_qty: item.stock_qty,
      warehouse: "Finished Goods Store",
      valuation_rate: item.standard_buying_rate
    }));
    setStockLedger(initialEntries);

    let totalValue = INITIAL_ITEMS.reduce((sum, item) => sum + (item.stock_qty * item.standard_buying_rate), 0);
    setGeneralLedger([
      {
        id: "GL-1000",
        posting_date: new Date().toISOString().split('T')[0],
        account: "Warehouse Stock (Asset)",
        debit: totalValue,
        credit: 0,
        voucher_type: "Opening Entry",
        voucher_no: "OPEN-001"
      },
      {
        id: "GL-1001",
        posting_date: new Date().toISOString().split('T')[0],
        account: "Temporary Opening Capital",
        debit: 0,
        credit: totalValue,
        voucher_type: "Opening Entry",
        voucher_no: "OPEN-001"
      }
    ]);
  };

  return (
    <ERPContext.Provider value={{
      currentRole,
      setCurrentRole,
      itemGroups,
      items,
      customers,
      vendors,
      salesOrders,
      deliveryNotes,
      salesInvoices,
      purchaseOrders,
      purchaseReceipts,
      purchaseInvoices,
      stockLedger,
      generalLedger,
      exercises,
      createItem,
      createCustomer,
      createVendor,
      createSalesOrder,
      createDeliveryNote,
      createPurchaseOrder,
      createPurchaseReceipt,
      runSQL,
      generateSampleData,
      resetDatabase
    }}>
      {children}
    </ERPContext.Provider>
  );
};
