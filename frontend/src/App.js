import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import "./App.css";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";

import { Pie, Line } from "react-chartjs-2";

// Import components
import { 
  HeroStatusCards, 
  SimplifiedNav, 
  DropdownFilter, 
  SimplifiedTable, 
  MinimalStatus 
} from './components/SimplifiedDashboard';
import { 
  SkeletonTable, 
  LoadingContainer, 
  NoTrafficEmptyState, 
  FilteredEmptyState,
  NetworkErrorState,
  ToastContainer,
  useToast 
} from './components/FeedbackComponents';
import IPDetailPanel from './IPDetailPanel';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

function App() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("TRAFFIC"); // "TRAFFIC", "ANALYTICS", or "GRAPHS"
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIP, setSelectedIP] = useState(null);
  const { toasts, success, error: errorToast, removeToast } = useToast();

  useEffect(() => {
    fetchLogs(true); // Initial load
    const interval = setInterval(() => fetchLogs(false), 5000); // Background updates
    return () => clearInterval(interval);
  }, []);

  const fetchLogs = async (isInitialLoad = false) => {
    try {
      // Only show loading spinner on initial load, not on background updates
      if (isInitialLoad) {
        setIsInitialLoading(true);
        setError(null);
      }
      
      const res = await axios.get("http://localhost:3001/logs");
      
      // Only update if data actually changed
      const newData = JSON.stringify(res.data);
      const oldData = JSON.stringify(logs);
      
      if (newData !== oldData) {
        setLogs(res.data);
      }
      
      if (isInitialLoad) {
        setIsInitialLoading(false);
      }
    } catch (err) {
      console.error("Error fetching logs:", err);
      if (isInitialLoad) {
        setError(err);
        setIsInitialLoading(false);
      }
      // For background updates, fail silently - don't disrupt user experience
    }
  };

  // Stats - memoized to prevent recalculation
  const stats = useMemo(() => {
    const total = logs.length;
    const attacks = logs.filter((l) => l.status === "ATTACK").length;
    const blocked = logs.filter((l) => l.status === "BLOCKED").length;
    const permBlocked = logs.filter((l) => l.status === "PERMANENTLY_BLOCKED").length;
    const normal = total - attacks - blocked - permBlocked;
    
    return { total, normal, attacks, blocked, permBlocked };
  }, [logs]);

  const { total, normal, attacks, blocked, permBlocked } = stats;

  // Pie Chart - memoized
  const pieData = useMemo(() => ({
    labels: ["Normal", "Attack", "Temp Blocked", "Perm Blocked"],
    datasets: [
      {
        data: [normal, attacks, blocked, permBlocked],
        backgroundColor: ["#16a34a", "#dc2626", "#ea580c", "#111827"],
        borderColor: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"],
        borderWidth: 2,
      },
    ],
  }), [normal, attacks, blocked, permBlocked]);

  // Line Chart - memoized
  const lineData = useMemo(() => ({
    labels: logs.slice(0, 10).reverse().map((_, i) => `T-${10 - i}`),
    datasets: [
      {
        label: "Traffic Status",
        data: logs.slice(0, 10).reverse().map((log) =>
          log.status === "PERMANENTLY_BLOCKED"
            ? 4
            : log.status === "BLOCKED"
            ? 3
            : log.status === "ATTACK"
            ? 2
            : 1
        ),
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.1)",
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: "#2563eb",
      },
    ],
    options: {
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            callback: function(value) {
              const labels = ["", "Normal", "Attack", "Temp Block", "Perm Block"];
              return labels[value] || "";
            }
          }
        }
      }
    }
  }), [logs]);

  // Filter - only applies to Traffic view - memoized
  const filteredLogs = useMemo(() => 
    filter === "ALL"
      ? logs
      : logs.filter((log) => log.status === filter),
    [logs, filter]
  );

  // IP Analytics Data - memoized
  const ipAnalyticsArray = useMemo(() => {
    const ipAnalytics = logs.reduce((acc, log) => {
      const ip = log.ip.replace("/", "");
      if (!acc[ip]) {
        acc[ip] = { ip, total: 0, normal: 0, attacks: 0, blocked: 0, permBlocked: 0 };
      }
      acc[ip].total += 1;
      if (log.status === "NORMAL") acc[ip].normal += 1;
      if (log.status === "ATTACK") acc[ip].attacks += 1;
      if (log.status === "BLOCKED") acc[ip].blocked += 1;
      if (log.status === "PERMANENTLY_BLOCKED") acc[ip].permBlocked += 1;
      return acc;
    }, {});

    return Object.values(ipAnalytics).sort((a, b) => b.total - a.total);
  }, [logs]);

  // Reset filter when changing tabs
  const handleTabChange = (newTab) => {
    setViewMode(newTab);
    if (newTab !== "TRAFFIC") {
      setFilter("ALL"); // Reset filter when leaving traffic view
    }
  };

  // Handle view threats from hero card
  const handleViewThreats = () => {
    setFilter("ATTACK");
    setViewMode("TRAFFIC");
  };

  // Handle IP click
  const handleIPClick = (ip) => {
    setSelectedIP(ip);
  };

  // Handle block IP
  const handleBlockIP = async (ip) => {
    try {
      const response = await axios.post(`http://localhost:3001/block/${ip}`);
      if (response.data.success) {
        success(`IP ${ip} blocked successfully`);
        setSelectedIP(null);
        // Refresh logs to show updated status
        setTimeout(() => fetchLogs(), 500);
      } else {
        errorToast(`Failed to block IP ${ip}`);
      }
    } catch (err) {
      console.error("Error blocking IP:", err);
      errorToast(`Failed to block IP ${ip}`);
    }
  };

  // Handle unblock IP
  const handleUnblockIP = async (ip) => {
    console.log('🔓 handleUnblockIP called with IP:', ip);
    try {
      console.log('🔓 Making API call to unblock IP:', ip);
      const response = await axios.post(`http://localhost:3001/unblock/${ip}`);
      console.log('🔓 API response:', response.data);
      
      if (response.data.success) {
        success(`IP ${ip} unblocked successfully`);
        setSelectedIP(null);
        // Refresh logs to show updated status
        setTimeout(() => fetchLogs(false), 500);
      } else {
        console.error('🔓 API returned success: false');
        errorToast(`Failed to unblock IP ${ip}`);
      }
    } catch (err) {
      console.error("🔓 Error unblocking IP:", err);
      errorToast(`Failed to unblock IP ${ip}: ${err.message}`);
    }
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setFilter("ALL");
  };

  // Tabs configuration
  const tabs = [
    { id: 'TRAFFIC', label: 'Traffic', icon: '📝' },
    { id: 'ANALYTICS', label: 'Analytics', icon: '🕵️' },
    { id: 'GRAPHS', label: 'Insights', icon: '📊' },
  ];

  // Filters configuration
  const filters = [
    { id: 'ALL', label: 'All', icon: '📊' },
    { id: 'NORMAL', label: 'Normal', icon: '✅' },
    { id: 'ATTACK', label: 'Attacks', icon: '⚠️' },
    { id: 'BLOCKED', label: 'Blocked', icon: '🚫' },
    { id: 'PERMANENTLY_BLOCKED', label: 'Perm Blocked', icon: '🔒' },
  ];

  // Show loading state only on initial load
  if (isInitialLoading) {
    return (
      <div className="container">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <h1>
          <span role="img" aria-label="Security">🔐</span> Security Dashboard
        </h1>
        <LoadingContainer message="Loading traffic data..." />
      </div>
    );
  }

  // Show error state only on initial load failure
  if (error) {
    return (
      <div className="container">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <h1>
          <span role="img" aria-label="Security">🔐</span> Security Dashboard
        </h1>
        <NetworkErrorState onRetry={() => fetchLogs(true)} />
      </div>
    );
  }

  return (
    <div className="container">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      
      {/* Header */}
      <header className="header-simplified">
        <h1 className="header-title">
          <span role="img" aria-label="Security">🔐</span> Security Dashboard
        </h1>
      </header>

      {/* Hero Status Cards */}
      <HeroStatusCards 
        stats={{ total, normal, attacks, blocked, permBlocked }} 
        onViewThreats={handleViewThreats} 
      />

      {/* Navigation Tabs */}
      <SimplifiedNav 
        activeTab={viewMode} 
        onTabChange={handleTabChange}
        tabs={tabs}
      />

      {/* Content based on View Mode */}
      <div className="content-simplified" id="main-content">
        {viewMode === "GRAPHS" ? (
          <>
            <div className="content-header">
              <h2 className="content-title">
                <span role="img" aria-label="Charts">📊</span>
                Visual Analytics
              </h2>
            </div>
            
            <div className="graphs-container">
              <div className="graph-item">
                <h3>Traffic Distribution</h3>
                <div className="graph-canvas-wrapper" role="img" aria-label="Pie chart showing traffic distribution by status">
                  <Pie data={pieData} />
                </div>
              </div>

              <div className="graph-item">
                <h3>Traffic Over Time</h3>
                <div className="graph-canvas-wrapper" role="img" aria-label="Line chart showing traffic patterns over time">
                  <Line data={lineData} />
                </div>
              </div>
            </div>
          </>
        ) : viewMode === "ANALYTICS" ? (
          <>
            <div className="content-header">
              <h2 className="content-title">
                <span role="img" aria-label="Analytics">🕵️</span>
                IP Analytics
              </h2>
            </div>
            
            {ipAnalyticsArray.length === 0 ? (
              <NoTrafficEmptyState />
            ) : (
              <SimplifiedTable
                data={ipAnalyticsArray}
                columns={[
                  { 
                    key: 'ip', 
                    label: 'IP Address',
                    render: (row) => (
                      <span 
                        className="ip-address clickable" 
                        onClick={() => handleIPClick(row.ip)}
                        role="button"
                        tabIndex={0}
                      >
                        {row.ip}
                      </span>
                    )
                  },
                  { key: 'total', label: 'Total', align: 'center' },
                  { 
                    key: 'normal', 
                    label: 'Normal', 
                    align: 'center',
                    render: (row) => <span className="metric success">{row.normal}</span>
                  },
                  { 
                    key: 'attacks', 
                    label: 'Attacks', 
                    align: 'center',
                    render: (row) => (
                      <span className="metric danger" style={{ fontWeight: row.attacks > 0 ? 'bold' : 'normal' }}>
                        {row.attacks}
                      </span>
                    )
                  },
                  { 
                    key: 'blocked', 
                    label: 'Temp Blocks', 
                    align: 'center',
                    render: (row) => <span className="metric warning">{row.blocked}</span>
                  },
                  { 
                    key: 'permBlocked', 
                    label: 'Perm Blocks', 
                    align: 'center',
                    render: (row) => row.permBlocked > 0 ? (
                      <span className="status-badge perm-blocked">{row.permBlocked}</span>
                    ) : (
                      <span className="metric">{row.permBlocked}</span>
                    )
                  },
                ]}
                emptyMessage="No analytics data available"
              />
            )}
          </>
        ) : (
          <>
            <div className="content-header">
              <h2 className="content-title">
                <span role="img" aria-label="Traffic">📝</span>
                Recent Activity
              </h2>
              <div className="content-actions">
                <DropdownFilter
                  activeFilter={filter}
                  onFilterChange={setFilter}
                  filters={filters}
                />
              </div>
            </div>
            
            {logs.length === 0 ? (
              <NoTrafficEmptyState />
            ) : filteredLogs.length === 0 ? (
              <FilteredEmptyState onClearFilters={handleClearFilters} />
            ) : (
              <SimplifiedTable
                data={filteredLogs}
                columns={[
                  { 
                    key: 'ip', 
                    label: 'IP Address',
                    render: (row) => (
                      <span 
                        className="ip-address clickable" 
                        onClick={() => handleIPClick(row.ip.replace("/", ""))}
                        role="button"
                        tabIndex={0}
                      >
                        {row.ip.replace("/", "")}
                      </span>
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
                ]}
                emptyMessage="No traffic matches your filter"
              />
            )}
          </>
        )}
      </div>

      {/* IP Detail Panel */}
      {selectedIP && (
        <IPDetailPanel
          ip={selectedIP}
          logs={logs}
          onClose={() => setSelectedIP(null)}
          onBlock={handleBlockIP}
          onUnblock={handleUnblockIP}
        />
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;