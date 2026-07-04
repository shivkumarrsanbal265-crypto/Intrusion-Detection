import React from 'react';

// ========================================
// LOADING STATES
// ========================================

export const SkeletonTable = ({ rows = 5 }) => {
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>IP Address</th>
            <th className="center">Status</th>
            <th className="right">Time</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, idx) => (
            <tr key={idx}>
              <td>
                <div className="skeleton skeleton-cell ip"></div>
              </td>
              <td className="center">
                <div className="skeleton skeleton-cell status"></div>
              </td>
              <td className="right">
                <div className="skeleton skeleton-cell time"></div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const SkeletonCards = ({ count = 5 }) => {
  return (
    <div className="stats">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton skeleton-card"></div>
      ))}
    </div>
  );
};

export const LoadingSpinner = ({ size = 'medium', color = 'primary' }) => {
  const sizeClass = size === 'small' ? 'small' : size === 'large' ? 'large' : '';
  const colorClass = color === 'white' ? 'white' : '';
  
  return (
    <div className={`spinner ${sizeClass} ${colorClass}`} role="status" aria-label="Loading">
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export const LoadingContainer = ({ message = 'Loading data...' }) => {
  return (
    <div className="loading-container">
      <LoadingSpinner size="large" />
      <div className="loading-text">{message}</div>
    </div>
  );
};

// ========================================
// EMPTY STATES
// ========================================

export const EmptyState = ({ 
  icon = '📭', 
  title = 'No Data Available', 
  description = 'There is no data to display at the moment.',
  actionLabel,
  onAction 
}) => {
  return (
    <div className="empty-state-container">
      <div className="empty-state-icon" role="img" aria-label={title}>
        {icon}
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-description">{description}</p>
      {actionLabel && onAction && (
        <div className="empty-state-action">
          <button className="empty-state-btn" onClick={onAction}>
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};

export const FilteredEmptyState = ({ onClearFilters }) => {
  return (
    <EmptyState
      icon="🔍"
      title="No Results Found"
      description="No traffic matches your current filters. Try adjusting your filter criteria."
      actionLabel="Clear Filters"
      onAction={onClearFilters}
    />
  );
};

export const NoTrafficEmptyState = () => {
  return (
    <EmptyState
      icon="🌐"
      title="No Traffic Detected"
      description="Your network security system is active and monitoring. Traffic logs will appear here as they are detected."
    />
  );
};

// ========================================
// ERROR STATES
// ========================================

export const ErrorState = ({ 
  title = 'Something Went Wrong', 
  description = 'We encountered an error while loading your data.',
  onRetry,
  onSupport
}) => {
  return (
    <div className="error-state-container">
      <div className="error-state-icon" role="img" aria-label="Error">
        ⚠️
      </div>
      <h3 className="error-state-title">{title}</h3>
      <p className="error-state-description">{description}</p>
      <div className="error-state-actions">
        {onRetry && (
          <button className="error-state-btn primary" onClick={onRetry}>
            Try Again
          </button>
        )}
        {onSupport && (
          <button className="error-state-btn secondary" onClick={onSupport}>
            Contact Support
          </button>
        )}
      </div>
    </div>
  );
};

export const NetworkErrorState = ({ onRetry }) => {
  return (
    <ErrorState
      title="Connection Error"
      description="Unable to connect to the server. Please check your internet connection and try again."
      onRetry={onRetry}
    />
  );
};

// ========================================
// TOAST NOTIFICATIONS
// ========================================

export const Toast = ({ 
  type = 'info', 
  title, 
  message, 
  onClose,
  autoClose = true,
  duration = 3000 
}) => {
  const [isExiting, setIsExiting] = React.useState(false);

  React.useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose && onClose();
    }, 200);
  };

  const getIcon = () => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✗';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return 'ℹ';
    }
  };

  return (
    <div className={`toast ${type} ${isExiting ? 'exiting' : ''}`} role="alert">
      <div className="toast-icon">{getIcon()}</div>
      <div className="toast-content">
        {title && <div className="toast-title">{title}</div>}
        <div className="toast-message">{message}</div>
      </div>
      <button 
        className="toast-close" 
        onClick={handleClose}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, onRemove }) => {
  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => onRemove(toast.id)}
          autoClose={toast.autoClose}
          duration={toast.duration}
        />
      ))}
    </div>
  );
};

// ========================================
// INLINE MESSAGES
// ========================================

export const InlineMessage = ({ type = 'info', message, onClose }) => {
  const getIcon = () => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✗';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return 'ℹ';
    }
  };

  return (
    <div className={`inline-message ${type}`} role="alert">
      <div className="inline-message-icon">{getIcon()}</div>
      <div className="inline-message-content">{message}</div>
      {onClose && (
        <button 
          className="toast-close" 
          onClick={onClose}
          aria-label="Dismiss message"
          style={{ color: 'currentColor' }}
        >
          ×
        </button>
      )}
    </div>
  );
};

// ========================================
// PROGRESS BAR
// ========================================

export const ProgressBar = ({ progress, indeterminate = false }) => {
  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
      <div 
        className={`progress-bar-fill ${indeterminate ? 'indeterminate' : ''}`}
        style={!indeterminate ? { width: `${progress}%` } : {}}
      ></div>
    </div>
  );
};

// ========================================
// BUTTON LOADING STATE
// ========================================

export const LoadingButton = ({ 
  loading, 
  children, 
  onClick, 
  className = '', 
  disabled,
  ...props 
}) => {
  return (
    <button
      className={`${className} ${loading ? 'btn-loading' : ''}`}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {children}
    </button>
  );
};

// ========================================
// CUSTOM HOOK FOR TOAST MANAGEMENT
// ========================================

export const useToast = () => {
  const [toasts, setToasts] = React.useState([]);

  const addToast = (toast) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, ...toast }]);
    return id;
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const success = (message, title) => {
    return addToast({ type: 'success', message, title });
  };

  const error = (message, title) => {
    return addToast({ type: 'error', message, title });
  };

  const warning = (message, title) => {
    return addToast({ type: 'warning', message, title });
  };

  const info = (message, title) => {
    return addToast({ type: 'info', message, title });
  };

  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    warning,
    info,
  };
};

// ========================================
// USAGE EXAMPLES
// ========================================

/*
// Loading States
<SkeletonTable rows={5} />
<SkeletonCards count={5} />
<LoadingSpinner size="large" />
<LoadingContainer message="Loading traffic data..." />

// Empty States
<EmptyState 
  icon="📭"
  title="No Data"
  description="Start monitoring to see traffic logs."
  actionLabel="Refresh"
  onAction={handleRefresh}
/>
<FilteredEmptyState onClearFilters={handleClearFilters} />
<NoTrafficEmptyState />

// Error States
<ErrorState 
  title="Failed to Load"
  description="Could not fetch traffic data."
  onRetry={handleRetry}
/>
<NetworkErrorState onRetry={handleRetry} />

// Toast Notifications
const { toasts, success, error, removeToast } = useToast();

success('IP blocked successfully');
error('Failed to block IP');

<ToastContainer toasts={toasts} onRemove={removeToast} />

// Inline Messages
<InlineMessage 
  type="warning" 
  message="Your filters returned no results."
  onClose={handleClose}
/>

// Progress Bar
<ProgressBar progress={75} />
<ProgressBar indeterminate />

// Loading Button
<LoadingButton 
  loading={isLoading}
  onClick={handleClick}
  className="action-btn primary"
>
  Block IP
</LoadingButton>
*/
