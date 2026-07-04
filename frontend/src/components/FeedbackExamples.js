import React, { useState, useEffect } from 'react';
import {
  SkeletonTable,
  SkeletonCards,
  LoadingContainer,
  EmptyState,
  FilteredEmptyState,
  NoTrafficEmptyState,
  ErrorState,
  NetworkErrorState,
  ToastContainer,
  InlineMessage,
  ProgressBar,
  LoadingButton,
  useToast
} from './FeedbackComponents';

// ========================================
// EXAMPLE 1: Table with Loading & Empty States
// ========================================

export const TrafficTableExample = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      const response = await fetch('http://localhost:3001/logs');
      const logs = await response.json();
      setData(logs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = filter === 'ALL' 
    ? data 
    : data.filter(item => item.status === filter);

  // Loading state
  if (loading) {
    return <SkeletonTable rows={5} />;
  }

  // Error state
  if (error) {
    return <NetworkErrorState onRetry={fetchData} />;
  }

  // Empty state - no data at all
  if (data.length === 0) {
    return <NoTrafficEmptyState />;
  }

  // Empty state - filtered results
  if (filteredData.length === 0) {
    return <FilteredEmptyState onClearFilters={() => setFilter('ALL')} />;
  }

  // Success state - render table
  return (
    <div className="table-container">
      <table>
        {/* Table content */}
      </table>
    </div>
  );
};

// ========================================
// EXAMPLE 2: Action with Toast Feedback
// ========================================

export const ActionWithToastExample = () => {
  const { toasts, success, error, removeToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleBlockIP = async (ip) => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Success
      success(`IP ${ip} has been blocked successfully`);
    } catch (err) {
      // Error
      error('Failed to block IP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => handleBlockIP('192.168.1.1')}
        className="action-btn danger"
      >
        Block IP
      </LoadingButton>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
};

// ========================================
// EXAMPLE 3: Progressive Loading
// ========================================

export const ProgressiveLoadingExample = () => {
  const [statsLoading, setStatsLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [data, setData] = useState([]);

  useEffect(() => {
    // Load stats first (fast)
    setTimeout(() => {
      setStats({ total: 150, attacks: 23, normal: 127 });
      setStatsLoading(false);
    }, 500);

    // Load table data second (slower)
    setTimeout(() => {
      setData([/* data */]);
      setTableLoading(false);
    }, 1500);
  }, []);

  return (
    <div>
      {/* Stats load first */}
      {statsLoading ? (
        <SkeletonCards count={5} />
      ) : (
        <div className="stats">
          {/* Render stats cards */}
        </div>
      )}

      {/* Table loads after */}
      {tableLoading ? (
        <SkeletonTable rows={5} />
      ) : (
        <div className="table-container">
          {/* Render table */}
        </div>
      )}
    </div>
  );
};

// ========================================
// EXAMPLE 4: Inline Validation Messages
// ========================================

export const FormWithInlineMessagesExample = () => {
  const [ipInput, setIpInput] = useState('');
  const [validationMessage, setValidationMessage] = useState(null);

  const validateIP = (ip) => {
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    
    if (!ip) {
      setValidationMessage(null);
      return;
    }

    if (!ipRegex.test(ip)) {
      setValidationMessage({
        type: 'error',
        message: 'Please enter a valid IP address (e.g., 192.168.1.1)'
      });
    } else {
      setValidationMessage({
        type: 'success',
        message: 'Valid IP address format'
      });
    }
  };

  return (
    <div>
      <input
        type="text"
        value={ipInput}
        onChange={(e) => {
          setIpInput(e.target.value);
          validateIP(e.target.value);
        }}
        placeholder="Enter IP address"
      />
      
      {validationMessage && (
        <InlineMessage
          type={validationMessage.type}
          message={validationMessage.message}
        />
      )}
    </div>
  );
};

// ========================================
// EXAMPLE 5: Upload Progress
// ========================================

export const UploadProgressExample = () => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleUpload = () => {
    setUploading(true);
    setProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  return (
    <div>
      <button onClick={handleUpload} disabled={uploading}>
        Upload File
      </button>
      
      {uploading && (
        <div>
          <ProgressBar progress={progress} />
          <p>Uploading... {progress}%</p>
        </div>
      )}
    </div>
  );
};

// ========================================
// EXAMPLE 6: Optimistic UI Update
// ========================================

export const OptimisticUpdateExample = () => {
  const [items, setItems] = useState([
    { id: 1, status: 'NORMAL' },
    { id: 2, status: 'ATTACK' },
  ]);
  const { success, error } = useToast();

  const handleBlock = async (id) => {
    // Optimistic update - update UI immediately
    const previousItems = [...items];
    setItems(items.map(item => 
      item.id === id ? { ...item, status: 'BLOCKED' } : item
    ));

    try {
      // Simulate API call
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          // Simulate 20% failure rate
          Math.random() > 0.2 ? resolve() : reject();
        }, 1000);
      });

      success('IP blocked successfully');
    } catch (err) {
      // Revert on error
      setItems(previousItems);
      error('Failed to block IP. Changes reverted.');
    }
  };

  return (
    <div>
      {items.map(item => (
        <div key={item.id}>
          <span>Status: {item.status}</span>
          <button onClick={() => handleBlock(item.id)}>
            Block
          </button>
        </div>
      ))}
    </div>
  );
};

// ========================================
// EXAMPLE 7: Multi-step Process
// ========================================

export const MultiStepProcessExample = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const { success } = useToast();

  const steps = [
    'Validating IP',
    'Checking threat database',
    'Applying block rules',
    'Updating firewall'
  ];

  const handleProcess = async () => {
    setLoading(true);
    
    for (let i = 1; i <= steps.length; i++) {
      setStep(i);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    setLoading(false);
    success('IP blocked successfully');
  };

  const progress = (step / steps.length) * 100;

  return (
    <div>
      <button onClick={handleProcess} disabled={loading}>
        Start Process
      </button>

      {loading && (
        <div>
          <p>Step {step} of {steps.length}: {steps[step - 1]}</p>
          <ProgressBar progress={progress} />
        </div>
      )}
    </div>
  );
};

// ========================================
// BEST PRACTICES SUMMARY
// ========================================

/*
1. LOADING STATES
   - Show skeleton screens for initial loads (feels faster)
   - Use spinners for button actions
   - Show progress bars for operations >3 seconds
   - Never leave users wondering if something is happening

2. EMPTY STATES
   - Always provide context (why is it empty?)
   - Offer next steps (what can they do?)
   - Use friendly illustrations
   - Differentiate between "no data" and "no results"

3. ERROR STATES
   - Be specific about what went wrong
   - Provide recovery options (retry, contact support)
   - Use appropriate severity (inline vs full-page)
   - Log errors for debugging

4. SUCCESS FEEDBACK
   - Confirm actions completed successfully
   - Use toasts for non-critical confirmations
   - Use inline messages for form submissions
   - Keep messages brief and clear

5. ANIMATIONS
   - Keep durations short (200-300ms)
   - Use appropriate easing functions
   - Respect prefers-reduced-motion
   - Don't animate layout properties (width, height)

6. ACCESSIBILITY
   - Use ARIA live regions for dynamic content
   - Provide text alternatives for icons
   - Ensure keyboard navigation works
   - Test with screen readers

7. PERFORMANCE
   - Debounce user input (300ms)
   - Use optimistic UI updates when safe
   - Show progressive loading (stats → table)
   - Avoid blocking the entire UI
*/
