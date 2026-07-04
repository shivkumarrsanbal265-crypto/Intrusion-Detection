import React from 'react';

// ========================================
// ENHANCED FILTER COMPONENT
// ========================================

export const EnhancedFilter = ({ 
  activeFilter, 
  onFilterChange, 
  resultCount, 
  totalCount,
  filters = [
    { id: 'ALL', label: 'All', icon: '📊' },
    { id: 'NORMAL', label: 'Normal', icon: '✅' },
    { id: 'ATTACK', label: 'Attack', icon: '⚠️' },
    { id: 'BLOCKED', label: 'Blocked', icon: '🚫' },
    { id: 'PERMANENTLY_BLOCKED', label: 'Perm Blocked', icon: '🔒' }
  ]
}) => {
  
  // Get result count message
  const getResultMessage = () => {
    if (activeFilter === 'ALL') {
      return (
        <>
          Showing <span className="result-count-number">all {totalCount}</span> requests
        </>
      );
    }
    
    if (resultCount === 0) {
      return (
        <>
          No {activeFilter.toLowerCase()} traffic found{' '}
          <span role="img" aria-label="success">✓</span>
        </>
      );
    }
    
    const filterLabel = filters.find(f => f.id === activeFilter)?.label.toLowerCase() || 'results';
    
    if (activeFilter === 'ATTACK') {
      return (
        <>
          <span role="img" aria-label="warning">⚠️</span>{' '}
          <span className="result-count-number">{resultCount}</span> attacks detected
        </>
      );
    }
    
    if (activeFilter === 'BLOCKED' || activeFilter === 'PERMANENTLY_BLOCKED') {
      return (
        <>
          <span role="img" aria-label="blocked">🚫</span>{' '}
          <span className="result-count-number">{resultCount}</span> IPs currently blocked
        </>
      );
    }
    
    return (
      <>
        Showing <span className="result-count-number">{resultCount}</span> {filterLabel} requests
      </>
    );
  };
  
  // Get result count severity
  const getResultSeverity = () => {
    if (activeFilter === 'ATTACK' && resultCount > 0) return 'critical';
    if (activeFilter === 'BLOCKED' && resultCount > 0) return 'warning';
    if (resultCount === 0 && activeFilter !== 'ALL') return 'success';
    return '';
  };

  return (
    <div className="filter-section">
      {/* Filter Buttons */}
      <div className="segmented-control-enhanced" role="radiogroup" aria-label="Traffic filter">
        {filters.map((filter) => (
          <button
            key={filter.id}
            className={`segment-btn-enhanced ${activeFilter === filter.id ? 'active' : ''}`}
            onClick={() => onFilterChange(filter.id)}
            role="radio"
            aria-checked={activeFilter === filter.id}
            aria-label={`Filter by ${filter.label}`}
          >
            <span className="filter-radio" aria-hidden="true"></span>
            <span role="img" aria-label={filter.label}>{filter.icon}</span>
            <span>{filter.label}</span>
          </button>
        ))}
      </div>
      
      {/* Result Count */}
      <div 
        className={`result-count ${getResultSeverity()}`}
        role="status"
        aria-live="polite"
      >
        {getResultMessage()}
        {activeFilter !== 'ALL' && (
          <button 
            className="clear-filter-btn"
            onClick={() => onFilterChange('ALL')}
            aria-label="Clear filter"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

// ========================================
// ENHANCED STATS CARDS
// ========================================

export const EnhancedStatsCard = ({
  type = 'neutral', // 'critical', 'warning', 'info', 'neutral'
  size = 'small', // 'small', 'medium', 'large', 'xlarge'
  icon,
  label,
  value,
  trend, // { direction: 'up' | 'down' | 'stable', value: '12%' }
  threshold, // { current: 23, max: 50 }
  onClick,
  showCTA = false,
  ctaLabel = 'View Details',
  shake = false
}) => {
  const [isShaking, setIsShaking] = React.useState(shake);
  
  React.useEffect(() => {
    if (shake) {
      setIsShaking(true);
      const timer = setTimeout(() => setIsShaking(false), 400);
      return () => clearTimeout(timer);
    }
  }, [shake]);
  
  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend.direction === 'up') return '↑';
    if (trend.direction === 'down') return '↓';
    return '→';
  };
  
  const thresholdPercentage = threshold 
    ? Math.min((threshold.current / threshold.max) * 100, 100)
    : 0;

  return (
    <div 
      className={`card-enhanced ${size} ${type} ${isShaking ? 'shake' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={`${label}: ${value}${trend ? `, ${trend.direction} ${trend.value}` : ''}`}
    >
      {/* Status Badge (for critical) */}
      {type === 'critical' && (
        <div className="card-status-badge critical" aria-hidden="true"></div>
      )}
      
      {/* Icon */}
      <div className="card-icon-enhanced" role="img" aria-label={label}>
        {icon}
      </div>
      
      {/* Label */}
      <div className="card-label-enhanced">{label}</div>
      
      {/* Value */}
      <div className="card-value-enhanced">{value}</div>
      
      {/* Trend */}
      {trend && (
        <div className={`card-trend ${trend.direction}`}>
          <span className="card-trend-icon">{getTrendIcon()}</span>
          <span>{trend.value}</span>
        </div>
      )}
      
      {/* Call to Action */}
      {showCTA && onClick && (
        <button className="card-cta" onClick={onClick}>
          {ctaLabel}
        </button>
      )}
      
      {/* Threshold Indicator */}
      {threshold && (
        <div className="threshold-indicator" aria-hidden="true">
          <div 
            className="threshold-fill" 
            style={{ width: `${thresholdPercentage}%` }}
          ></div>
        </div>
      )}
    </div>
  );
};

// ========================================
// SMART STATS CONTAINER
// ========================================

export const SmartStatsContainer = ({ stats, onCardClick }) => {
  const { total, normal, attacks, blocked, permBlocked } = stats;
  
  // Determine card sizes and types based on data
  const getAttackCardProps = () => {
    if (attacks === 0) {
      return { size: 'small', type: 'info', showCTA: false };
    }
    if (attacks <= 5) {
      return { size: 'medium', type: 'warning', showCTA: false };
    }
    if (attacks <= 15) {
      return { size: 'large', type: 'critical', showCTA: true };
    }
    return { size: 'xlarge', type: 'critical', showCTA: true, shake: true };
  };
  
  const getBlockedCardProps = () => {
    const totalBlocked = blocked + permBlocked;
    if (totalBlocked === 0) {
      return { size: 'small', type: 'info', showCTA: false };
    }
    if (totalBlocked <= 5) {
      return { size: 'small', type: 'warning', showCTA: false };
    }
    return { size: 'medium', type: 'warning', showCTA: true };
  };
  
  const attackProps = getAttackCardProps();
  const blockedProps = getBlockedCardProps();

  return (
    <div className="stats-enhanced">
      {/* Total - Always small, neutral */}
      <EnhancedStatsCard
        type="neutral"
        size="small"
        icon="📊"
        label="Total"
        value={total}
      />
      
      {/* Normal - Always small, info */}
      <EnhancedStatsCard
        type="info"
        size="small"
        icon="✅"
        label="Normal"
        value={normal}
      />
      
      {/* Attacks - Dynamic based on count */}
      <EnhancedStatsCard
        {...attackProps}
        icon="⚠️"
        label={attacks === 0 ? 'All Clear' : 'Attacks'}
        value={attacks}
        threshold={{ current: attacks, max: 20 }}
        onClick={attacks > 0 ? () => onCardClick('ATTACK') : undefined}
        ctaLabel="View Attacks"
      />
      
      {/* Blocked - Dynamic based on count */}
      <EnhancedStatsCard
        {...blockedProps}
        icon="🚫"
        label="Temp Blocked"
        value={blocked}
        onClick={blocked > 0 ? () => onCardClick('BLOCKED') : undefined}
        ctaLabel="View Blocked"
      />
      
      {/* Perm Blocked - Show if > 0 */}
      {permBlocked > 0 && (
        <EnhancedStatsCard
          type="critical"
          size="medium"
          icon="🔒"
          label="Perm Blocked"
          value={permBlocked}
          onClick={() => onCardClick('PERMANENTLY_BLOCKED')}
          showCTA
          ctaLabel="View Details"
        />
      )}
    </div>
  );
};

// ========================================
// USAGE EXAMPLES
// ========================================

/*
// Enhanced Filter
<EnhancedFilter
  activeFilter={filter}
  onFilterChange={setFilter}
  resultCount={filteredLogs.length}
  totalCount={logs.length}
/>

// Individual Card
<EnhancedStatsCard
  type="critical"
  size="large"
  icon="⚠️"
  label="Attacks"
  value={23}
  trend={{ direction: 'up', value: '12%' }}
  threshold={{ current: 23, max: 50 }}
  onClick={handleViewAttacks}
  showCTA
  ctaLabel="View Details"
  shake={newAttackDetected}
/>

// Smart Container (Automatic sizing)
<SmartStatsContainer
  stats={{
    total: 150,
    normal: 127,
    attacks: 23,
    blocked: 15,
    permBlocked: 3
  }}
  onCardClick={(filter) => setActiveFilter(filter)}
/>
*/
