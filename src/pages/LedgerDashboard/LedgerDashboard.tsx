import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LedgerDashboardService, 
  DashboardStats, 
  RecentActivity, 
  TopVendor, 
  AgingAnalysis, 
  OpenInvoice, 
  Property,
  PropertyFinancialSummary,
  Vendor
} from '../../services/LedgerDashboard.service';
import { GetAllPropertyApi } from '../../services/PropertyManagement.service';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import Pagination from '../../components/Pagination/Pagination';
import './LedgerDashboard.scss';

const LedgerDashboard: React.FC = () => {
  // Navigation hook
  const navigate = useNavigate();
  
  // State for dashboard data
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [topVendors, setTopVendors] = useState<TopVendor[]>([]);
  const [agingAnalysis, setAgingAnalysis] = useState<AgingAnalysis[]>([]);
  const [openInvoices, setOpenInvoices] = useState<OpenInvoice[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyFinancialSummary, setPropertyFinancialSummary] = useState<PropertyFinancialSummary[]>([]);
  
  // State for filters and pagination
  const [selectedProperty, setSelectedProperty] = useState<number>(0);
  const [selectedAging, setSelectedAging] = useState<string>('all');
  const [selectedCompany, setSelectedCompany] = useState<number>(0);
  const [invoicesPage, setInvoicesPage] = useState(1);
  const [totalInvoicesPages, setTotalInvoicesPages] = useState(1);
  const [totalInvoices, setTotalInvoices] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('open,overdue');
  const [isFiltering, setIsFiltering] = useState(false);
  
  // Loading states
  const [loading, setLoading] = useState(true);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportingAging, setExportingAging] = useState(false);
  const [exportingInvoices, setExportingInvoices] = useState(false);
  
  // Additional state for API data
  const [availableVendors, setAvailableVendors] = useState<Vendor[]>([]);
  const [filterOptions, setFilterOptions] = useState<any>(null);

  // Fetch properties from the proper endpoint
  const fetchProperties = async () => {
    try {
      const response = await GetAllPropertyApi();
      if (response && response.status === 100) {
        const propertyList = response.data.map((property: any) => ({
          id: property.id,
          name: property.name
        }));
        setProperties(propertyList);
        
        // Set the first property as default if none selected and properties available
        if (selectedProperty === 0 && propertyList.length > 0) {
          setSelectedProperty(propertyList[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching properties:', err);
    }
  };

  // Fetch property financial summary
  const fetchPropertyFinancialSummary = async () => {
    try {
      const response = await LedgerDashboardService.getPropertyFinancialSummary();
      if (response.status === 100) {
        setPropertyFinancialSummary(response.data);
      }
    } catch (err) {
      console.error('Error fetching property financial summary:', err);
      // Set empty array on error
      setPropertyFinancialSummary([]);
    }
  };

  // Fetch filter options
  const fetchFilterOptions = async (propertyId: number) => {
    try {
      const response = await LedgerDashboardService.getFilters(propertyId);
      if (response.status === 100) {
        setFilterOptions(response.data);
        setAvailableVendors(response.data.vendors || []);
      }
    } catch (err) {
      console.error('Error fetching filter options:', err);
    }
  };

  // Export aging analysis
  const handleExportAging = async (format: 'excel' | 'csv') => {
    if (selectedProperty === 0) {
      alert('Please select a property first.');
      return;
    }
    
    try {
      setExportingAging(true);
      await LedgerDashboardService.exportAgingAnalysis(selectedProperty, format);
      // Success notification could be added here
    } catch (err) {
      console.error('Error exporting aging analysis:', err);
      alert('Failed to export aging analysis. Please check your connection and try again.');
    } finally {
      setExportingAging(false);
    }
  };

  // Export invoices
  const handleExportInvoices = async (format: 'excel' | 'csv') => {
    if (selectedProperty === 0) {
      alert('Please select a property first.');
      return;
    }
    
    try {
      setExportingInvoices(true);
      await LedgerDashboardService.exportInvoices(
        selectedProperty, 
        format, 
        statusFilter,
        selectedCompany > 0 ? selectedCompany : undefined, // vendorId
        searchTerm
      );
      // Success notification could be added here
    } catch (err) {
      console.error('Error exporting invoices:', err);
      alert('Failed to export invoices. Please check your connection and try again.');
    } finally {
      setExportingInvoices(false);
    }
  };

  // Get financial data for selected property
  const getSelectedPropertyFinancialData = () => {
    return propertyFinancialSummary.find(p => p.property_id === selectedProperty);
  };

  // Format string amount to number for calculations
  const parseAmount = (amountString: string): number => {
    return parseFloat(amountString.replace(/[^0-9.-]+/g, '')) || 0;
  };

  // Fetch all dashboard data
  const fetchDashboardData = async () => {
    // Don't fetch dashboard data if no property is selected
    if (selectedProperty === 0) return;
    
    try {
      setLoadingStats(true);
      setError(null);

      // Fetch main dashboard data
      const dashboardResponse = await LedgerDashboardService.getDashboardData(selectedProperty);
      if (dashboardResponse.status === 100) {
        setStats(dashboardResponse.data.stats);
        setAgingAnalysis(dashboardResponse.data.aging_analysis);
      } else {
        throw new Error('Failed to fetch dashboard data');
      }

      // Fetch vendors separately
      await fetchVendors();

      // Fetch recent activities separately
      await fetchRecentActivities();

      // Fetch filter options for this property
      await fetchFilterOptions(selectedProperty);

    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Unable to load dashboard data. Please try refreshing.');
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch recent activities
  const fetchRecentActivities = async () => {
    try {
      const activitiesResponse = await LedgerDashboardService.getRecentActivities(5);
      if (activitiesResponse.status === 100) {
        setRecentActivities(activitiesResponse.data.activities);
      }
    } catch (err) {
      console.error('Error fetching recent activities:', err);
      setRecentActivities([]);
    }
  };

  // Fetch vendors
  const fetchVendors = async () => {
    if (selectedProperty === 0) return;
    
    try {
      const vendorsResponse = await LedgerDashboardService.getVendors(selectedProperty, 5);
      if (vendorsResponse.status === 100) {
        setTopVendors(vendorsResponse.data);
      }
    } catch (err) {
      console.error('Error fetching vendors:', err);
      setTopVendors([]);
    }
  };

  // Fetch open invoices separately for better performance
  const fetchOpenInvoices = async () => {
    if (selectedProperty === 0) return;
    
    try {
      setLoadingInvoices(true);

      // Build search parameters
      let searchQuery = searchTerm;
      if (selectedCompany > 0) {
        // If we have vendor filter options, we can apply vendor filtering
        // This would require the API to support vendor_id parameter
        searchQuery = searchTerm; // For now, just use search term
      }

      const invoicesResponse = await LedgerDashboardService.getOpenInvoices(
        selectedProperty, 
        statusFilter, 
        invoicesPage, 
        10, 
        searchQuery,
        '-due_date' // Default ordering by due date descending
      );
      
      if (invoicesResponse.status === 100) {
        setOpenInvoices(invoicesResponse.data.results);
        setTotalInvoicesPages(invoicesResponse.data.total_pages);
        setTotalInvoices(invoicesResponse.data.count);
      } else {
        throw new Error('Failed to fetch invoices');
      }

    } catch (err) {
      console.error('Invoices error:', err);
      setError('Unable to load invoices. Please try refreshing.');
      setOpenInvoices([]);
      setTotalInvoices(0);
      setTotalInvoicesPages(1);
    } finally {
      setLoadingInvoices(false);
    }
  };

  // Fetch properties and financial summary on component mount
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchProperties(),
          fetchPropertyFinancialSummary()
        ]);
      } catch (error) {
        console.error('Error initializing data:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  // Fetch dashboard data when property changes
  useEffect(() => {
    if (selectedProperty > 0) {
      fetchDashboardData();
    }
  }, [selectedProperty]);

  // Fetch invoices when filters change
  useEffect(() => {
    if (selectedProperty > 0) {
      fetchOpenInvoices();
    }
  }, [selectedProperty, invoicesPage, searchTerm, statusFilter]);

  // Auto-select first property if none selected
  useEffect(() => {
    if (selectedProperty === 0 && properties.length > 0) {
      setSelectedProperty(properties[0].id);
    }
  }, [properties, selectedProperty]);

  // Format currency
  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === 'string' ? parseAmount(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numAmount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Handle filter application
  const handleApplyFilters = async () => {
    setIsFiltering(true);
    try {
      // Reset pagination when applying filters
      setInvoicesPage(1);
      
      // Fetch fresh data with new filters
      await Promise.all([
        fetchDashboardData(),
        fetchOpenInvoices()
      ]);
    } catch (error) {
      console.error('Error applying filters:', error);
    } finally {
      setIsFiltering(false);
    }
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSelectedAging('all');
    setSelectedCompany(0);
    setSearchTerm('');
    setStatusFilter('open,overdue');
    setInvoicesPage(1);
    // Don't clear selectedProperty as it's the main filter
  };

  // Refresh dashboard data
  const handleRefreshData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchDashboardData(),
        fetchOpenInvoices(),
        fetchPropertyFinancialSummary(),
        fetchRecentActivities(),
        fetchVendors()
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle invoice number click to navigate to invoice detail
  const handleInvoiceClick = (invoiceId: number) => {
    navigate(`/invoice-management/${invoiceId}`);
  };


  if (loading) {
    return (
      <div className="ledger-dashboard">
        <div className="dashboard-skeleton">
          {/* Filter Section Skeleton */}
          <div className="skeleton-filter-section">
            <div className="skeleton-filter-row">
              <div className="skeleton-filter-group">
                <div className="skeleton-rect" style={{ height: '20px', width: '80px', marginBottom: '8px' }}></div>
                <div className="skeleton-rect" style={{ height: '40px', width: '200px' }}></div>
                <div className="skeleton-metric">
                  <div className="skeleton-rect" style={{ height: '30px', width: '60px', margin: '10px auto 5px' }}></div>
                  <div className="skeleton-rect" style={{ height: '16px', width: '80px', margin: '0 auto' }}></div>
                </div>
              </div>
              <div className="skeleton-filter-group">
                <div className="skeleton-rect" style={{ height: '20px', width: '80px', marginBottom: '8px' }}></div>
                <div className="skeleton-rect" style={{ height: '40px', width: '200px' }}></div>
                <div className="skeleton-metric">
                  <div className="skeleton-rect" style={{ height: '30px', width: '60px', margin: '10px auto 5px' }}></div>
                  <div className="skeleton-rect" style={{ height: '16px', width: '100px', margin: '0 auto' }}></div>
                </div>
              </div>
              <div className="skeleton-filter-group">
                <div className="skeleton-rect" style={{ height: '20px', width: '80px', marginBottom: '8px' }}></div>
                <div className="skeleton-rect" style={{ height: '40px', width: '200px' }}></div>
                <div className="skeleton-metric">
                  <div className="skeleton-rect" style={{ height: '30px', width: '60px', margin: '10px auto 5px' }}></div>
                  <div className="skeleton-rect" style={{ height: '16px', width: '80px', margin: '0 auto' }}></div>
                </div>
              </div>
              <div className="skeleton-rect" style={{ height: '40px', width: '120px' }}></div>
            </div>
          </div>

          {/* Main Content Skeleton */}
          <div className="skeleton-dashboard-layout">
            <div className="skeleton-left-column">
              <div className="skeleton-card">
                <div className="skeleton-rect" style={{ height: '24px', width: '150px', marginBottom: '20px' }}></div>
                {[1, 2, 3].map(i => (
                  <div key={i} className="skeleton-activity-item">
                    <div className="skeleton-circle" style={{ width: '32px', height: '32px' }}></div>
                    <div style={{ flex: 1 }}>
                      <div className="skeleton-rect" style={{ height: '16px', width: '100%', marginBottom: '8px' }}></div>
                      <div className="skeleton-rect" style={{ height: '12px', width: '60px' }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="skeleton-right-column">
              <div className="skeleton-card">
                <div className="skeleton-rect" style={{ height: '24px', width: '200px', marginBottom: '20px' }}></div>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="skeleton-rect" style={{ height: '40px', width: '100%', marginBottom: '24px' }}></div>
                ))}
              </div>
            </div>
          </div>

          {/* Buckets Skeleton */}
          <div className="skeleton-buckets">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="skeleton-bucket">
                <div className="skeleton-rect" style={{ height: '16px', width: '60px', margin: '0 auto 10px' }}></div>
                <div className="skeleton-rect" style={{ height: '24px', width: '80px', margin: '0 auto' }}></div>
              </div>
            ))}
          </div>

          {/* Table Skeleton */}
          <div className="skeleton-card">
            <div className="skeleton-rect" style={{ height: '24px', width: '150px', marginBottom: '20px' }}></div>
            <div className="skeleton-table">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="skeleton-table-row">
                  {[1, 2, 3, 4, 5, 6].map(j => (
                    <div key={j} className="skeleton-rect" style={{ height: '20px', width: '100%' }}></div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Don't show error state anymore since we have fallback data
  // if (error) {
  //   return (
  //     <div className="ledger-dashboard">
  //       <div className="error-container">
  //         <div className="alert alert-warning" role="alert">
  //           {error}
  //           <button 
  //             className="btn btn-outline-warning ms-3" 
  //             onClick={fetchDashboardData}
  //           >
  //             Retry API
  //           </button>
  //         </div>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="ledger-dashboard">
      {/* Enhanced Filter Section */}
      <div className="filter-section">
        <div className="filter-header">
          <div className="filter-title">
            <h2>Dashboard Overview</h2>
            <button 
              className="refresh-btn" 
              onClick={handleRefreshData}
              title="Refresh dashboard data"
              disabled={loading}
            >
              🔄
            </button>
              </div>
          {(selectedProperty > 0 || selectedAging !== 'all' || selectedCompany > 0) && (
            <button 
              className="clear-filters-btn"
              onClick={handleClearFilters}
              title="Clear all filters"
            >
              ✖️ Clear Filters
            </button>
          )}
        </div>
        
        <div className="filter-row">
          <div className="filter-group">
            <div className="filter-dropdown">
              <label>
                🏨 Select Hotels
                <span className="tooltip" title="Filter by hotel property">ℹ️</span>
              </label>
            <select 
              className="form-select"
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(Number(e.target.value))}
            >
                <option value={0}>All Hotels</option>
                {properties.map(property => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
            </select>
          </div>
            <div className="filter-metric">
              <span className="metric-number">{stats?.total_hotels || 0}</span>
              <span className="metric-label">Total Hotels</span>
            </div>
          </div>
          
          <div className="filter-group">
            <div className="filter-dropdown">
              <label>
                📅 Select Aging
                <span className="tooltip" title="Filter by invoice aging period">ℹ️</span>
              </label>
              <select 
                className="form-select"
                value={selectedAging}
                onChange={(e) => setSelectedAging(e.target.value)}
              >
                <option value="all">All Periods</option>
                <option value="current">Current (0-30 days)</option>
                <option value="30-60">30-60 Days</option>
                <option value="60-90">60-90 Days</option>
                <option value="90+">90+ Days (Overdue)</option>
              </select>
            </div>
            <div className="filter-metric">
              <span className="metric-number">{stats?.active_invoices || 0}</span>
              <span className="metric-label">Active Invoices</span>
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-dropdown">
              <label>
                🏢 Select Company
                <span className="tooltip" title="Filter by vendor company">ℹ️</span>
              </label>
              <select 
                className="form-select"
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(Number(e.target.value))}
              >
                <option value={0}>All Companies</option>
                {availableVendors.map(vendor => (
                  <option key={vendor.id} value={vendor.id}>
                    {vendor.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-metric">
              <span className="metric-number">{stats?.companies || 0}</span>
              <span className="metric-label">Companies</span>
            </div>
          </div>

          <div className="filter-actions">
            <button 
              className={`filter-button ${isFiltering ? 'loading' : ''}`}
              onClick={handleApplyFilters}
              disabled={isFiltering}
            >
              {isFiltering ? '⏳ Filtering...' : '🔍 Apply Filters'}
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="alert alert-danger" role="alert">
          <strong>⚠️ {error}</strong>
          <button 
            className="btn btn-outline-danger ms-3" 
            onClick={handleRefreshData}
          >
            🔄 Retry
          </button>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="dashboard-layout">
        {/* Left Column */}
        <div className="left-column">
          {/* Recent Activity */}
          <div className="dashboard-card recent-activity-card">
          <div className="card-header">
              <h3>Recent Activity</h3>
          </div>
          <div className="card-content">
              {loadingStats ? (
                <div className="loading-activities">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="skeleton-activity-item">
                      <div className="skeleton-circle" style={{ width: '32px', height: '32px' }}></div>
                      <div style={{ flex: 1 }}>
                        <div className="skeleton-rect" style={{ height: '16px', width: '100%', marginBottom: '8px' }}></div>
                        <div className="skeleton-rect" style={{ height: '12px', width: '60px' }}></div>
                  </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="activities-list">
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity) => (
                    <div key={activity.id} className="activity-item">
                      <div className="activity-icon">
                        {activity.action === 'create' ? '📄' : 
                         activity.action === 'update' ? '✏️' : 
                         activity.action === 'delete' ? '🗑️' : '👁️'}
                    </div>
                      <div className="activity-content">
                        <p className="activity-description">
                          {activity.description}
                        </p>
                        <div className="activity-time">
                          {formatDate(activity.timestamp)}
                    </div>
                    </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-activities">
                    <p>No recent activities</p>
                  </div>
                )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="right-column">
          {/* Accounts Receivable Aging Chart */}
          <div className="dashboard-card aging-chart-card">
          <div className="card-header">
              <h3>Accounts Receivable Aging</h3>
          </div>
          <div className="card-content">
              {loadingStats ? (
                <div className="loading-chart">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="skeleton-rect" style={{ height: '40px', width: '100%', marginBottom: '24px' }}></div>
                  ))}
                  </div>
              ) : (
                <div className="aging-chart-container">
                {agingAnalysis.map((item, index) => {
                  const amounts = agingAnalysis.map(a => parseAmount(a.amount));
                  const maxAmount = Math.max(...amounts);
                  const barWidth = maxAmount > 0 ? (parseAmount(item.amount) / maxAmount) * 100 : 0;
                  return (
                    <div key={index} className="chart-bar">
                      <div className="bar-container">
                        <div 
                          className={`bar aging-bar-${index}`}
                          style={{ width: `${barWidth}%` }}
                        />
                  </div>
                </div>
                  );
                })}
              </div>
              )}
            </div>
            </div>
          </div>
        </div>

      {/* Top Vendors Section */}
      <div className="dashboard-card vendors-card">
          <div className="card-header">
          <h3>Top Vendors</h3>
          </div>
          <div className="card-content">
          {loadingStats ? (
            <div className="loading-vendors">
              {[1, 2, 3].map(i => (
                <div key={i} className="skeleton-vendor-item">
                  <div className="skeleton-rect" style={{ height: '20px', width: '60%', marginBottom: '8px' }}></div>
                  <div className="skeleton-rect" style={{ height: '16px', width: '40%' }}></div>
                </div>
              ))}
                  </div>
          ) : topVendors.length > 0 ? (
            <div className="vendors-list">
              {topVendors.map((vendor) => (
                <div key={vendor.vendor_id} className="vendor-item">
                  <div className="vendor-info">
                    <h4 className="vendor-name">{vendor.vendor_name}</h4>
                    <div className="vendor-stats">
                      <span className="stat">
                        <strong>{vendor.total_invoices}</strong> invoices
                      </span>
                      <span className="stat">
                        <strong>{formatCurrency(vendor.total_outstanding)}</strong> outstanding
                      </span>
                      {vendor.overdue_invoices > 0 && (
                        <span className="stat overdue">
                          <strong>{vendor.overdue_invoices}</strong> overdue
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="vendor-date">
                    Last: {formatDate(vendor.last_invoice_date)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-vendors">
              <p>No vendors found</p>
            </div>
          )}
          </div>
        </div>

      {/* Aging Buckets Row */}
      <div className="aging-buckets">
        {agingAnalysis.length > 0 ? (
          agingAnalysis.map((item, index) => (
            <div key={index} className="bucket">
              <span className="bucket-label">{item.label}</span>
              <span className="bucket-amount">{formatCurrency(item.amount)}</span>
          </div>
          ))
        ) : (
          // Default buckets when no data
          <>
            <div className="bucket">
              <span className="bucket-label">Current</span>
              <span className="bucket-amount">$0.00</span>
            </div>
            <div className="bucket">
              <span className="bucket-label">30 - 60</span>
              <span className="bucket-amount">$0.00</span>
            </div>
            <div className="bucket">
              <span className="bucket-label">60 - 90</span>
              <span className="bucket-amount">$0.00</span>
            </div>
            <div className="bucket">
              <span className="bucket-label">90 +</span>
              <span className="bucket-amount">$0.00</span>
          </div>
          </>
        )}
        </div>

      {/* Enhanced Open Invoices Table */}
      <div className="dashboard-card open-invoices-card">
          <div className="card-header">
          <div className="header-left">
            <h3>📋 Open Invoices</h3>
            <span className="invoice-count">
              {totalInvoices > 0 ? `${totalInvoices} invoices` : 'No invoices'}
            </span>
          </div>
          <div className="header-right">
            <div className="search-container">
              <div className="search-input-wrapper">
                <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                {searchTerm && (
                  <button 
                    className="clear-search" 
                    onClick={() => setSearchTerm('')}
                    title="Clear search"
                  >
                    ✖️
                  </button>
                )}
              </div>
            </div>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              className="status-filter"
              >
              <option value="open,overdue">All Open</option>
                <option value="open">Open Only</option>
                <option value="overdue">Overdue Only</option>
                <option value="paid">Paid</option>
              </select>
          </div>
        </div>
        <div className="card-content">
          {loadingInvoices ? (
            <div className="loading-state">
              <div className="skeleton-table">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="skeleton-table-row">
                    {[1, 2, 3, 4, 5, 6].map(j => (
                      <div key={j} className="skeleton-rect" style={{ height: '20px', width: '100%' }}></div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : openInvoices.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📄</div>
              <h4>No invoices found</h4>
              <p>
                {searchTerm 
                  ? `No invoices match your search "${searchTerm}"`
                  : 'No invoices match the current filters'
                }
              </p>
              {searchTerm && (
                <button 
                  className="btn btn-primary"
                  onClick={() => setSearchTerm('')}
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="invoices-table">
              <table>
                <thead>
                  <tr>
                    <th>
                      Invoice #
                      <span className="sort-icon" title="Click to sort">⚫</span>
                    </th>
                    <th>
                      Vendor
                      <span className="sort-icon" title="Click to sort">⚫</span>
                    </th>
                    <th>
                      Amount
                      <span className="sort-icon" title="Click to sort">⚫</span>
                    </th>
                    <th>
                      Due Date
                      <span className="sort-icon" title="Click to sort">⚫</span>
                    </th>
                    <th>Status</th>
                    {/* <th>Actions</th> */}
                  </tr>
                </thead>
                <tbody>
                  {/* Dynamic data from API */}
                  {openInvoices.map((invoice) => (
                    <tr key={invoice.id} className="invoice-row">
                      <td className="invoice-number" onClick={() => handleInvoiceClick(invoice.id)}>{invoice.invoice_number}</td>
                      <td className="vendor-name">{invoice.vendor.name}</td>
                      <td className="amount">{formatCurrency(invoice.amount)}</td>
                      <td className="due-date">{formatDate(invoice.due_date)}</td>
                      <td>
                        <StatusBadge data={invoice.status} />
                      </td>
                      {/* <td className="actions">
                        <div className="action-buttons">
                          <button className="action-btn view" title="View invoice">👁️</button>
                          <button className="action-btn edit" title="Edit invoice">✏️</button>
                          <button className="action-btn delete" title="Delete invoice">🗑️</button>
                        </div>
                      </td> */}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
            
            {totalInvoicesPages > 1 && (
              <div className="pagination-container">
              <div className="pagination-info">
                Showing page {invoicesPage} of {totalInvoicesPages} ({totalInvoices} total invoices)
              </div>
                <Pagination
                  itemsPerPage={10}
                  count={totalInvoices}
                  currentPage={invoicesPage}
                  onPageChange={setInvoicesPage}
                />
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default LedgerDashboard; 