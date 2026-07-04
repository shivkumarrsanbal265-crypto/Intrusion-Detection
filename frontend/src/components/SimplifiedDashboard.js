import React, { useState } from 'react';

// ========================================
// SIMPLIFIED HERO CARDS
// ========================================

export const HeroStatusCards = ({ stats, onViewThreats }) => {
  const { total, normal, attacks, blocked, permBlocked } = stats;
  const totalThreats = attacks + blocked + permBlocked;
  const safePercentage = total > 0 ? Math.round((normal / total) * 100) : 0;
  const threatPercentage = total > 0 ? Math.round((totalThreats / total) * 100) : 0;
  
  const isCritical = attacks > 15;

  return (
    <div className="hero-status">
      {/* Safe Card */}
      <div className="hero-card safe">
        <div className="hero-header">
          <div className="hero-icon" role="img" aria-label="Safe">✅</div>
          <h2 className="hero-title">All Clear</h2>
        </div>
        
        <div className="hero-body">
          <div className="hero-primary">{normal}</div>
          <div className="hero-secondary">normal requests</div>
        </div>
        
        <div className="hero-footer">
          <div className="hero-percentage">{safePercentage}% of traffic</div>
        </div>
      </div>

      {/* Threats Card */}
      <div 
        className={`hero-card threats ${isCritical ? 'critical' : ''}`}
        onClick={totalThreats > 0 ? onViewThreats : undefined}
        role={totalThreats > 0 ? 'button' : undefined}
        tabIndex={totalThreats > 0 ? 0 : undefined}
        aria-label={`${totalThreats} threats detected. Click to view details.`}
      >
        <div className="hero-header">
          <div className="hero-icon" role="img" aria-label="Threats">
            {totalThreats === 0 ? '🛡️' : '⚠️'}
          </div>
          <h2 className="hero-title">
            {totalThreats === 0 ? 'No Threats' : 'Threats'}
          </h2>
        </div>
        
        <div className="hero-body">
          <div className="hero-primary">{totalThreats}</div>
          <div className="hero-secondary">
            {totalThreats === 0 ? 'System secure' : 'require attention'}
          </div>
          
          {totalThreats > 0 && (
            <div className="hero-breakdown">
              {attacks > 0 && (
                <div className="hero-breakdown-item">
                  <span>⚠️</span>
                  <span>{attacks} active attacks</span>
                </div>
              )}
              {blocked > 0 && (
                <div className="hero-breakdown-item">
                  <span>🚫</span>
                  <span>{blocked} temp blocked</span>
                </div>
              )}
              {permBlocked > 0 && (
                <div className="hero-breakdown-item">
                  <span>🔒</span>
                  <span>{permBlocked} perm blocked</span>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="hero-footer">
          <div className="hero-percentage">
            {threatPercentage}% of traffic
          </div>
        </div>
      </div>
    </div>
  );
};

// ========================================
// SIMPLIFIED NAVIGATION
// ========================================

export const SimplifiedNav = ({ activeTab, onTabChange, tabs }) => {
  return (
    <nav className="nav-simplified" role="tablist" aria-label="Dashboard navigation">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-controls={`${tab.id}-panel`}
        >
          <span role="img" aria-label={tab.label}>{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
};

// ========================================
// DROPDOWN FILTER
// ========================================

export const DropdownFilter = ({ activeFilter, onFilterChange, filters }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const activeFilterLabel = filters.find(f => f.id === activeFilter)?.label || 'All';
  
  const handleSelect = (filterId) => {
    onFilterChange(filterId);
    setIsOpen(false);
  };
  
  // Close on outside click
  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.filter-dropdown')) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <div className="filter-dropdown">
      <button 
        className="filter-dropdown-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label="Filter traffic"
      >
        <span>Filter: {activeFilterLabel}</span>
        <span>{isOpen ? '▲' : '▼'}</span>
      </button>
      
      {isOpen && (
        <div className="filter-dropdown-menu" role="menu">
          {filters.map((filter) => (
            <div
              key={filter.id}
              className={`filter-dropdown-item ${activeFilter === filter.id ? 'active' : ''}`}
              onClick={() => handleSelect(filter.id)}
              role="menuitem"
            >
              <span role="img" aria-label={filter.label}>{filter.icon}</span>
              <span>{filter.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ========================================
// SIMPLIFIED TABLE
// ========================================

export const SimplifiedTable = ({ data, columns, emptyMessage = 'No data available' }) => {
  if (data.length === 0) {
    return (
      <div className="empty-state-container">
        <div className="empty-state-icon">📭</div>
        <div className="empty-state-title">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <table className="table-simplified">
      <thead>
        <tr>
          {columns.map((col) => (
            <th 
              key={col.key} 
              className={col.align || ''}
              style={{ width: col.width }}
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, idx) => (
          <tr key={row.id || idx}>
            {columns.map((col) => (
              <td key={col.key} className={col.align || ''}>
                {col.render ? col.render(row) : row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// ========================================
// MINIMAL STATUS BADGE
// ========================================

export const MinimalStatus = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'NORMAL':
        return { icon: '✅', label: 'Normal', className: 'safe' };
      case 'ATTACK':
        return { icon: '⚠️', label: 'Attack', className: 'threat' };
      case 'BLOCKED':
        return { icon: '🚫', label: 'Blocked', className: 'warning' };
      case 'PERMANENTLY_BLOCKED':
        return { icon: '🔒', label: 'Perm Blocked', className: 'threat' };
      default:
        return { icon: '❓', label: status, className: '' };
    }
  };
  
  const config = getStatusConfig();
  
  return (
    <span className={`status-minimal ${config.className}`}>
      <span role="img" aria-label={config.label}>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
};

// ========================================
// COMPLETE SIMPLIFIED DASHBOARD
// ========================================

export const SimplifiedDashboard = ({ logs }) => {
  const [activeTab, setActiveTab] = useState('TRAFFIC');
  const [activeFilter, setActiveFilter] = useState('ALL');
  
  // Calculate stats
  const stats = {
    total: logs.length,
    normal: logs.filter(l => l.status === 'NORMAL').length,
    attacks: logs.filter(l => l.status === 'ATTACK').length,
    blocked: logs.filter(l => l.status === 'BLOCKED').length,
    permBlocked: logs.filter(l => l.status === 'PERMANENTLY_BLOCKED').length,
  };
  
  // Filter data
  const filteredLogs = activeFilter === 'ALL' 
    ? logs 
    : logs.filter(log => log.status === activeFilter);
  
  // Tabs configuration
  const tabs = [
    { id: 'TRAFFIC', label: 'Traffic', icon: '📝' },
    { id: 'ANALYTICS', label: 'Analytics', icon: '🕵️' },
    { id: 'INSIGHTS', label: 'Insights', icon: '📊' },
  ];
  
  // Filters configuration
  const filters = [
    { id: 'ALL', label: 'All', icon: '📊' },
    { id: 'NORMAL', label: 'Normal', icon: '✅' },
    { id: 'ATTACK', label: 'Attacks', icon: '⚠️' },
    { id: 'BLOCKED', label: 'Blocked', icon: '🚫' },
    { id: 'PERMANENTLY_BLOCKED', label: 'Perm Blocked', icon: '🔒' },
  ];
  
  // Table columns
  const columns = [
    { 
      key: 'ip', 
      label: 'IP Address', 
      render: (row) => (
        <span className="ip-address">{row.ip.replace('/', '')}</span>
      )
    },
    { 
      key: 'status', 
      label: 'Status', 
      align: 'center',
      render: (row) => <MinimalStatus status={row.status} />
    },
    { 
      key: 'time', 
      label: 'Time', 
      align: 'right',
      render: (row) => (
        <time dateTime={new Date(row.time).toISOString()}>
          {new Date(row.time).toLocaleTimeString()}
        </time>
      )
    },
  ];
  
  const handleViewThreats = () => {
    setActiveFilter('ATTACK');
  };

  return (
    <div className="dashboard-simplified">
      {/* Header */}
      <header className="header-simplified">
        <h1 className="header-title">Security Dashboard</h1>
        <div className="header-actions">
          <button className="header-btn" aria-label="Settings">
            ⚙️ Settings
          </button>
        </div>
      </header>
      
      {/* Hero Status Cards */}
      <HeroStatusCards stats={stats} onViewThreats={handleViewThreats} />
      
      {/* Navigation */}
      <SimplifiedNav 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        tabs={tabs}
      />
      
      {/* Content */}
      <div className="content-simplified">
        <div className="content-header">
          <h2 className="content-title">Recent Activity</h2>
          <div className="content-actions">
            <DropdownFilter
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              filters={filters}
            />
          </div>
        </div>
        
        <SimplifiedTable
          data={filteredLogs}
          columns={columns}
          emptyMessage="No traffic matches your filter"
        />
      </div>
    </div>
  );
};

// ========================================
// USAGE EXAMPLE
// ========================================

/*
import { SimplifiedDashboard } from './components/SimplifiedDashboard';

function App() {
  const [logs, setLogs] = useState([]);
  
  // Fetch logs...
  
  return <SimplifiedDashboard logs={logs} />;
}
*/
