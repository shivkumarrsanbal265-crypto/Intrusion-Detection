import React, { useState, useEffect } from 'react';

const IPDetailPanel = ({ ip, logs, onClose, onBlock, onUnblock }) => {
  const [isClosing, setIsClosing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [toast, setToast] = useState(null);

  // Filter logs for this specific IP
  const ipLogs = logs.filter(log => log.ip.replace("/", "") === ip);
  
  // Calculate statistics
  const stats = {
    total: ipLogs.length,
    normal: ipLogs.filter(l => l.status === "NORMAL").length,
    attacks: ipLogs.filter(l => l.status === "ATTACK").length,
    blocked: ipLogs.filter(l => l.status === "BLOCKED").length,
    permBlocked: ipLogs.filter(l => l.status === "PERMANENTLY_BLOCKED").length,
  };

  // Get current status (most recent log)
  const currentStatus = ipLogs.length > 0 ? ipLogs[0].status : "UNKNOWN";
  const isBlocked = currentStatus === "PERMANENTLY_BLOCKED";

  // Timeline data (last 20 events)
  const timelineData = ipLogs.slice(0, 20).reverse();

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // Handle close with animation
  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 200);
  };

  // Handle block action
  const handleBlock = () => {
    setShowConfirmation(true);
  };

  const confirmBlock = () => {
    onBlock(ip);
    setShowConfirmation(false);
    showToast('IP blocked successfully', 'success');
  };

  // Handle unblock action
  const handleUnblock = () => {
    console.log('🔓 Unblock button clicked for IP:', ip);
    onUnblock(ip);
    showToast('IP unblocked successfully', 'success');
  };

  // Handle copy IP
  const handleCopy = () => {
    navigator.clipboard.writeText(ip);
    showToast('IP address copied to clipboard', 'success');
  };

  // Show toast notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'NORMAL': return '✅';
      case 'ATTACK': return '⚠️';
      case 'BLOCKED': return '🚫';
      case 'PERMANENTLY_BLOCKED': return '🔒';
      default: return '❓';
    }
  };

  // Get status class
  const getStatusClass = (status) => {
    switch (status) {
      case 'NORMAL': return 'normal';
      case 'ATTACK': return 'attack';
      case 'BLOCKED': return 'blocked';
      case 'PERMANENTLY_BLOCKED': return 'perm-blocked';
      default: return '';
    }
  };

  return (
    <>
      {/* Overlay */}
      <div className="panel-overlay" onClick={handleClose} />

      {/* Side Panel */}
      <div className={`side-panel ${isClosing ? 'closing' : ''}`}>
        {/* Header */}
        <div className="panel-header">
          <div className="panel-header-top">
            <div className="panel-ip-section">
              <h2 className="panel-ip-address">{ip}</h2>
              <button 
                className="panel-copy-icon" 
                onClick={handleCopy}
                aria-label="Copy IP address"
                title="Copy IP address"
              >
                📋
              </button>
            </div>
            <button 
              className="panel-close-btn" 
              onClick={handleClose}
              aria-label="Close panel"
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="panel-body">
          {/* Summary Cards */}
          <div className="panel-summary">
            <div className="panel-summary-card">
              <div className="panel-summary-label">Total Requests</div>
              <div className="panel-summary-value">{stats.total}</div>
            </div>
            <div className="panel-summary-card">
              <div className="panel-summary-label">Attack Attempts</div>
              <div className="panel-summary-value danger">{stats.attacks}</div>
            </div>
            <div className="panel-summary-card">
              <div className="panel-summary-label">Normal Traffic</div>
              <div className="panel-summary-value success">{stats.normal}</div>
            </div>
            <div className="panel-summary-card">
              <div className="panel-summary-label">Current Status</div>
              <div className={`panel-summary-value ${getStatusClass(currentStatus)}`}>
                {getStatusIcon(currentStatus)}
              </div>
            </div>
          </div>

          {/* Timeline Section */}
          <div className="panel-section">
            <h3 className="panel-section-title">
              <span>📊</span>
              Activity Timeline
            </h3>
            <div className="panel-timeline">
              <div className="timeline-bars">
                {timelineData.map((log, idx) => {
                  const maxHeight = 80;
                  const height = Math.max(20, (idx + 1) * (maxHeight / timelineData.length));
                  return (
                    <div
                      key={log._id}
                      className={`timeline-bar ${getStatusClass(log.status)}`}
                      style={{ height: `${height}px` }}
                      title={`${log.status} - ${new Date(log.time).toLocaleString()}`}
                    />
                  );
                })}
              </div>
              <div className="timeline-legend">
                <div className="timeline-legend-item">
                  <div className="timeline-legend-dot" style={{ background: 'var(--success)' }}></div>
                  <span>Normal</span>
                </div>
                <div className="timeline-legend-item">
                  <div className="timeline-legend-dot" style={{ background: 'var(--danger)' }}></div>
                  <span>Attack</span>
                </div>
                <div className="timeline-legend-item">
                  <div className="timeline-legend-dot" style={{ background: 'var(--warning)' }}></div>
                  <span>Blocked</span>
                </div>
                <div className="timeline-legend-item">
                  <div className="timeline-legend-dot" style={{ background: 'var(--neutral-900)' }}></div>
                  <span>Perm Block</span>
                </div>
              </div>
            </div>
          </div>

          {/* Activity History */}
          <div className="panel-section">
            <h3 className="panel-section-title">
              <span>📝</span>
              Activity History
            </h3>
            <div className="panel-activity">
              <div className="panel-activity-header">
                <h4 className="panel-activity-title">Recent Events</h4>
                <span className="panel-activity-count">{ipLogs.length} total</span>
              </div>
              <div className="panel-activity-list">
                {ipLogs.length === 0 ? (
                  <div className="panel-empty">
                    <div className="panel-empty-icon">📭</div>
                    <div className="panel-empty-text">No activity recorded</div>
                  </div>
                ) : (
                  ipLogs.map((log) => (
                    <div key={log._id} className="panel-activity-item">
                      <div className={`panel-activity-icon ${getStatusClass(log.status)}`}>
                        {getStatusIcon(log.status)}
                      </div>
                      <div className="panel-activity-content">
                        <div className="panel-activity-status">
                          {log.status === "PERMANENTLY_BLOCKED"
                            ? "Permanently Blocked"
                            : log.status === "BLOCKED"
                            ? "Temporarily Blocked"
                            : log.status}
                        </div>
                        <div className="panel-activity-time">
                          {new Date(log.time).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="modal-overlay" onClick={() => setShowConfirmation(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <span>⚠️</span>
                Confirm Block Action
              </h3>
              <button 
                className="modal-close" 
                onClick={() => setShowConfirmation(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-confirmation">
                <div className="modal-confirmation-icon">🔒</div>
                <p className="modal-confirmation-text">
                  Are you sure you want to permanently block IP address{' '}
                  <span className="modal-confirmation-highlight">{ip}</span>?
                </p>
                <div className="modal-warning">
                  <div className="modal-warning-text">
                    <span>⚠️</span>
                    This action will prevent all future traffic from this IP address.
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="modal-btn modal-btn-secondary"
                onClick={() => setShowConfirmation(false)}
              >
                Cancel
              </button>
              <button 
                className="modal-btn modal-btn-danger"
                onClick={confirmBlock}
              >
                Block IP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          <span>{toast.type === 'success' ? '✓' : '✗'}</span>
          {toast.message}
        </div>
      )}
    </>
  );
};

export default IPDetailPanel;
