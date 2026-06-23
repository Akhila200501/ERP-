# ERPNext Implementation Analyst Simulator

A premium, interactive, and comprehensive ERP simulation application styled after the industry-standard **ERPNext (Frappe Desk) UI**. 

This repository simulates the functional, administrative, and data-modelling workflows of an **ERP Implementation Analyst**—enabling portfolio verification of system setup, auditing, credit limits, safety stock thresholds, role authorization, and double-entry general ledgers.

---

## 🌟 Key Functional Areas & Implementation Skills Showcased

### 1. Inventory & Catalog Setup (Stock Module)
*   **SKU Onboarding:** Configuration of items with unique Item Codes, groups, description, and standard Unit of Measure (UOM).
*   **Safety Stock Controls:** Custom safety stock thresholds that trigger automated system-wide reorder alert notices when warehouse inventory dips below safe margins.
*   **Stock Ledger Auditing:** Chronological ledgers tracking every single physical stock adjustment with document voucher references (such as Goods Receipts or Shipments).

### 2. Purchase Workflow (Buying Module)
*   **Supplier Directory:** Master data record configuration for Vendor groups (Manufacturers, Wholesalers, Distributors) with Payment Terms (Net 30, Due on Receipt).
*   **Requisition Loop:** Draft, review, and submit Purchase Orders (PO) that transition to Material Receipts.
*   **Goods Receipt Note (GRN):** Submitting a Purchase Receipt increases stock catalogs, updates standard buying values, and logs details in the Stock Ledger.

### 3. Sales Workflow (Sales Module)
*   **Customer Directory:** Setup customer files, contact records, and active Credit Limits.
*   **Credit Controls:** Real-time validation checks that immediately block sales order submissions if a customer's total outstanding balance + the new order total exceeds their credit limit.
*   **Shipment & Fulfillments:** Submitting a Delivery Note validates physical inventory availability, prevents negative stock situations, logs deductions in the Stock Ledger, generates invoices, and updates Accounts Receivable.

### 4. Accounting Ledger (Accounts Module)
*   **Double-Entry Trial Auditing:** Automated GL postings log debits and credits for:
    *   *Warehouse Stock (Asset)*
    *   *Accounts Receivable (Asset)*
    *   *Accounts Payable (Liability)*
    *   *Sales Revenue (Income)*
    *   *Cost of Goods Sold (Expense)*
*   **Balance Validation:** Built-in trial balance validation confirming total Debits = total Credits.
*   **Dynamic Profit & Loss Statement:** Live calculations of Revenue, COGS, Gross Profit, and Net Income compiled directly from General Ledger accounts.

### 5. Interactive SQL Console (Database Engine)
*   **DocType SQL Terminal:** Run queries directly against simulated relational tables including:
    *   `tabItem` (SKU Catalog)
    *   `tabCustomer` / `tabVendor` (Registries)
    *   `tabSalesOrder` / `tabPurchaseOrder` (Transactions)
    *   `tabStockLedger` / `tabGeneralLedger` (Journal logs)
*   **Console Schema Sidebar:** Interactive sidebar demonstrating relational foreign keys and database schemas.

### 6. Role-Based Access Control (RBAC) Security
*   Selectable role profiles (System Manager, Stock Manager, Sales User, Accounts User) that dynamically alter access to tabs and buttons:
    *   *Stock Managers* can create items and receive stock but cannot see DB Consoles or Invoices.
    *   *Sales Users* can submit orders and ship materials but are blocked from catalog creation and accounting sheets.
    *   *Accounts Users* access ledger records and invoices but are blocked from DB query access.

---

## 🛠️ Tech Stack & Architecture

*   **Framework:** React 18, Vite.
*   **Styling:** Custom Vanilla CSS (fluid layouts, HSL design system tokens, responsive sidebars, premium card animations).
*   **Icons:** Lucide React.
*   **Database:** Local state-driven SQL simulator parsing basic `SELECT`, `WHERE`, and wildcard operations.

---

## 🚀 Getting Started

### Prerequisites
*   Node.js (version 18 or above recommended)
*   npm

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Akhila200501/ERP-.git
   cd ERP-
   ```
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Run the local development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

### Production Build
To build the static application assets:
```bash
npm run build
```
The compiled, production-ready static assets will be located in the `/dist` directory, suitable for deployment on Vercel, Netlify, or GitHub Pages.
