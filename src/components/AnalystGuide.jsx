import React, { useContext, useState } from 'react';
import { ERPContext } from '../context/ERPContext';
import { CheckCircle2, ChevronRight, Award, HelpCircle, BookOpen } from 'lucide-react';

export default function AnalystGuide() {
  const { exercises } = useContext(ERPContext);
  const [selectedExId, setSelectedExId] = useState(1);

  const selectedEx = exercises.find(e => e.id === selectedExId) || exercises[0];
  const allCompleted = exercises.every(e => e.completed);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-section">
          <h1 className="page-title">Implementation Analyst Guide</h1>
          <p className="page-subtitle">Interactive Training Sandbox & Workflow Certification</p>
        </div>
      </div>

      {/* Certification Celebration Banner */}
      {allCompleted && (
        <div className="alert-box alert-box-success" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '16px', 
          padding: '24px', 
          marginBottom: '24px',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div style={{ 
            backgroundColor: 'white', 
            color: 'hsl(var(--success))', 
            padding: '12px', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            boxShadow: 'var(--shadow-md)'
          }}>
            <Award size={36} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '4px' }}>ERPNext Configuration Certificate Completed!</h2>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.5, opacity: 0.9 }}>
              Congratulations! You have successfully configured master files (items, suppliers), executed the procurement receiving cycle, and completed order fulfillment cycles with credit check compliance. This demonstrates full competency in ERP functional configuration and database design.
            </p>
          </div>
        </div>
      )}

      <div className="guide-container">
        
        {/* Left Exercises Selector */}
        <div className="exercise-list">
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: 'hsl(var(--text-muted))', marginBottom: '8px' }}>
            Training Curriculum
          </h3>
          {exercises.map((ex) => (
            <div 
              key={ex.id}
              className={`exercise-card ${selectedExId === ex.id ? 'active' : ''} ${ex.completed ? 'completed' : ''}`}
              onClick={() => setSelectedExId(ex.id)}
            >
              {ex.completed && <div className="exercise-status-icon">&checkmark;</div>}
              <div className="exercise-card-header">
                <div className="exercise-num">{ex.id}</div>
                <div className="exercise-title">{ex.title}</div>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'hsl(var(--text-light))', paddingLeft: '36px' }}>
                {ex.description}
              </p>
            </div>
          ))}
        </div>

        {/* Right Exercise Details Panel */}
        <div className="exercise-detail-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '16px' }}>
            <div>
              <span className={`badge ${selectedEx.completed ? 'badge-success' : 'badge-warning'}`} style={{ marginBottom: '8px' }}>
                {selectedEx.completed ? 'COMPLETED' : 'INCOMPLETE'}
              </span>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                Exercise {selectedEx.id}: {selectedEx.title}
              </h2>
            </div>
            <BookOpen size={24} style={{ color: 'hsl(var(--text-light))' }} />
          </div>

          <div className="exercise-instructions">
            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: 'hsl(var(--text-muted))', marginBottom: '8px' }}>
              Background Context
            </h4>
            <p style={{ fontSize: '0.9rem', marginBottom: '16px' }}>
              As an Implementation Analyst, a core responsibility is configuring and validating system compliance guidelines. This exercise requires functional execution (submitting DocTypes) to configure and test the database.
            </p>

            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: 'hsl(var(--text-muted))', marginBottom: '8px' }}>
              Task Instructions
            </h4>
            <div style={{ 
              backgroundColor: 'hsl(var(--bg-app))', 
              padding: '16px', 
              borderRadius: 'var(--radius-md)', 
              border: '1px solid hsl(var(--border))',
              fontSize: '0.875rem',
              lineHeight: 1.6,
              whiteSpace: 'pre-line' 
            }}>
              {selectedEx.instruction}
            </div>
          </div>

          {/* Verification Checklist */}
          <div>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: 'hsl(var(--text-muted))', marginBottom: '12px' }}>
              System Validation Status
            </h4>
            <div className="exercise-checklist">
              <div className="exercise-check-item">
                <div className={`check-box ${selectedEx.completed ? 'checked' : ''}`}>
                  {selectedEx.completed && <CheckCircle2 size={14} fill="currentColor" style={{ color: 'white' }} />}
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: selectedEx.completed ? 600 : 'normal' }}>
                  {selectedEx.completed 
                    ? "System has verified all requirements for this exercise! ✅" 
                    : "Waiting for database configuration actions... ⏳"
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Implementation Tips */}
          <div className="alert-box alert-box-info" style={{ margin: 0 }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <HelpCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Analyst Configuration Tip:</strong> 
                {selectedEx.id === 1 && " Open the Stock module, click 'New Item', and enter the specifications. When you submit, the context engine automatically updates catalog arrays."}
                {selectedEx.id === 2 && " Open the Buying module, switch to the 'Vendors' sub-tab, and click 'New Vendor'. Enter the details to register Pacific Components Ltd."}
                {selectedEx.id === 3 && " Switch role to Stock Manager. Open the Buying module, draft a new Purchase Order for Pacific Components Ltd adding ITEM-006. Submit the PO, then click 'Receive Stock' to receive items."}
                {selectedEx.id === 4 && " Switch role to Sales User. Open the Sales module, create a new Sales Order for Wayne Enterprises adding 5 units of ITEM-001. Submit it, then click 'Ship & Invoice' to deliver and test credit logs."}
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
