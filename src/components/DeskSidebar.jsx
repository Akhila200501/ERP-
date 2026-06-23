import React, { useContext } from 'react';
import { ERPContext } from '../context/ERPContext';
import { LayoutDashboard, Box, ShoppingCart, CreditCard, Landmark, Database, BookOpen, Lock } from 'lucide-react';

export default function DeskSidebar({ activeView, setActiveView }) {
  const { currentRole, exercises } = useContext(ERPContext);

  // Define permissions check
  const hasAccess = (view) => {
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

  const navItems = [
    { name: 'Desk', label: 'Desk Workspace', icon: LayoutDashboard },
    { name: 'Stock', label: 'Stock (Inventory)', icon: Box },
    { name: 'Buying', label: 'Buying (Purchase)', icon: ShoppingCart },
    { name: 'Sales', label: 'Sales & CRM', icon: CreditCard },
    { name: 'Accounts', label: 'Accounts (Finance)', icon: Landmark },
    { name: 'Console', label: 'Database Console', icon: Database },
    { name: 'Guide', label: 'Analyst Guide', icon: BookOpen }
  ];

  // Calculate completed exercises percentage
  const completedCount = exercises.filter(e => e.completed).length;
  const progressPercent = Math.round((completedCount / exercises.length) * 100);

  return (
    <aside className="desk-sidebar">
      <div className="sidebar-title">Modules</div>
      <ul className="sidebar-menu">
        {navItems.map((item) => {
          const allowed = hasAccess(item.name);
          const IconComponent = item.icon;
          
          return (
            <li key={item.name}>
              <a 
                href={`#${item.name}`}
                className={`sidebar-item ${activeView === item.name ? 'active' : ''} ${!allowed ? 'restricted' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveView(item.name);
                }}
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  opacity: allowed ? 1 : 0.6,
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <IconComponent className="sidebar-item-icon" />
                  <span>{item.label}</span>
                </div>
                {!allowed && <Lock size={12} style={{ color: 'hsl(var(--text-light))' }} />}
              </a>
            </li>
          );
        })}
      </ul>

      {/* Analyst Training Progress Card */}
      <div style={{
        marginTop: 'auto',
        padding: '16px',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'hsl(var(--bg-app))',
        border: '1px solid hsl(var(--border))',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px', textTransform: 'uppercase', color: 'hsl(var(--text-muted))' }}>
          <span>Analyst Tasks</span>
          <span>{progressPercent}%</span>
        </div>
        <div style={{
          width: '100%',
          height: '6px',
          backgroundColor: 'hsl(var(--border))',
          borderRadius: '3px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${progressPercent}%`,
            height: '100%',
            backgroundColor: 'hsl(var(--success))',
            transition: 'width 0.4s ease'
          }}></div>
        </div>
        <div style={{ fontSize: '0.7rem', color: 'hsl(var(--text-light))', marginTop: '6px', textAlign: 'center' }}>
          {completedCount} of {exercises.length} configured
        </div>
      </div>
    </aside>
  );
}
