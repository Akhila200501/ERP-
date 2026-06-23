import React, { useState, useContext } from 'react';
import { ERPProvider, ERPContext } from './context/ERPContext';
import DeskHeader from './components/DeskHeader';
import DeskSidebar from './components/DeskSidebar';
import DashboardView from './views/DashboardView';
import StockModule from './views/StockModule';
import BuyingModule from './views/BuyingModule';
import SalesModule from './views/SalesModule';
import AccountsModule from './views/AccountsModule';
import DatabaseConsole from './components/DatabaseConsole';
import AnalystGuide from './components/AnalystGuide';
import { Lock } from 'lucide-react';

function MainApp() {
  const [activeView, setActiveView] = useState('Desk');
  const { currentRole } = useContext(ERPContext);

  // Define page authorization mapping
  const isAuthorized = (view) => {
    if (currentRole === 'System Manager') return true;
    if (view === 'Desk' || view === 'Guide') return true;

    switch (currentRole) {
      case 'Stock Manager':
        return ['Stock', 'Buying'].includes(view);
      case 'Sales User':
        return ['Sales'].includes(view);
      case 'Accounts User':
        return ['Accounts', 'Sales', 'Buying'].includes(view);
      default:
        return false;
    }
  };

  const renderActiveView = () => {
    if (!isAuthorized(activeView)) {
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
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Module Access Denied</h2>
          <p style={{ color: 'hsl(var(--text-muted))', maxWidth: '400px', marginBottom: '20px' }}>
            The active security profile (<strong>{currentRole}</strong>) is not authorized to access this module. Please select an authorized role or return to the main workspace.
          </p>
          <button className="btn btn-primary" onClick={() => setActiveView('Desk')}>
            Return to Desk
          </button>
        </div>
      );
    }

    switch (activeView) {
      case 'Desk':
        return <DashboardView setActiveView={setActiveView} />;
      case 'Stock':
        return <StockModule />;
      case 'Buying':
        return <BuyingModule />;
      case 'Sales':
        return <SalesModule />;
      case 'Accounts':
        return <AccountsModule />;
      case 'Console':
        return <DatabaseConsole />;
      case 'Guide':
        return <AnalystGuide />;
      default:
        return <DashboardView setActiveView={setActiveView} />;
    }
  };

  return (
    <div className="app-container">
      <DeskHeader setActiveView={setActiveView} />
      
      <div className="desk-body">
        <DeskSidebar activeView={activeView} setActiveView={setActiveView} />
        
        <main className="main-content">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ERPProvider>
      <MainApp />
    </ERPProvider>
  );
}
