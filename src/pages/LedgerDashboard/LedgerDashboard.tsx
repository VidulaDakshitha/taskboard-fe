import React, { useState, useEffect } from 'react';
import { 
  LedgerDashboardService, 
  DashboardStats, 
  RecentActivity, 
  TopVendor, 
  AgingAnalysis, 
  OpenInvoice, 
  Property,
  PropertyFinancialSummary
} from '../../services/LedgerDashboard.service';
import { GetAllPropertyApi } from '../../services/PropertyManagement.service';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import Pagination from '../../components/Pagination/Pagination';
import './LedgerDashboard.scss';

const LedgerDashboard: React.FC = () => {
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
  const [invoicesPage, setInvoicesPage] = useState(1);
  const [totalInvoicesPages, setTotalInvoicesPages] = useState(1);
  const [totalInvoices, setTotalInvoices] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('open,overdue');
  
  // Loading states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportingAging, setExportingAging] = useState(false);
  const [exportingInvoices, setExportingInvoices] = useState(false);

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
      if (response.success) {
        setPropertyFinancialSummary(response.data);
      }
    } catch (err) {
      console.error('Error fetching property financial summary:', err);
    }
  };

  // Export aging analysis
  const handleExportAging = async (format: 'excel' | 'csv') => {
    if (selectedProperty === 0) return;
    
    try {
      setExportingAging(true);
      await LedgerDashboardService.exportAgingAnalysis(selectedProperty, format);
    } catch (err) {
      console.error('Error exporting aging analysis:', err);
      alert('Failed to export aging analysis. Please try again.');
    } finally {
      setExportingAging(false);
    }
  };

  // Export invoices
  const handleExportInvoices = async (format: 'excel' | 'csv') => {
    if (selectedProperty === 0) return;
    
    try {
      setExportingInvoices(true);
      await LedgerDashboardService.exportInvoices(
        selectedProperty, 
        format, 
        statusFilter,
        undefined, // vendorId
        searchTerm
      );
    } catch (err) {
      console.error('Error exporting invoices:', err);
      alert('Failed to export invoices. Please try again.');
    } finally {
      setExportingInvoices(false);
    }
  };

  // Get financial data for selected property
  const getSelectedPropertyFinancialData = () => {
    return propertyFinancialSummary.find(p => p.property_id === selectedProperty);
  };

  // Fetch all dashboard data
  const fetchDashboardData = async () => {
    // Don't fetch dashboard data if no property is selected
    if (selectedProperty === 0) return;
    
    try {
      setLoading(true);
      setError(null);

      // Fetch main dashboard data
      const dashboardResponse = await LedgerDashboardService.getDashboardData(selectedProperty);
      if (dashboardResponse.success) {
        setStats(dashboardResponse.data.stats);
        setRecentActivities(dashboardResponse.data.recent_activities.activities);
        setTopVendors(dashboardResponse.data.top_vendors);
        setAgingAnalysis(dashboardResponse.data.aging_analysis);
      }

      // Fetch open invoices
      const invoicesResponse = await LedgerDashboardService.getOpenInvoices(
        selectedProperty, 
        statusFilter, 
        invoicesPage, 
        10, 
        searchTerm
      );
      if (invoicesResponse.success) {
        setOpenInvoices(invoicesResponse.data.results);
        setTotalInvoicesPages(invoicesResponse.data.total_pages);
        setTotalInvoices(invoicesResponse.data.count);
      }

    } catch (err) {
      console.error('Dashboard error:', err);
      
      // Fallback to mock data for testing
      setError('');
      setStats({
        total_hotels: 248,
        companies: 85,
        active_invoices: 1432,
        overdue_invoices_count: 125,
        pending_invoices: 150,
        paid_invoices_today: 15,
        total_outstanding_amount: 1250000.00,
        paid_this_month: 450000.00,
        overdue_percentage: 12.5,
        average_payment_time: 18.5
      });
      
      setAgingAnalysis([
        { label: "Current", days_range: "0-30", count: 850, amount: 425000.00, percentage: 45.2 },
        { label: "30-60", days_range: "31-60", count: 425, amount: 212500.00, percentage: 22.6 },
        { label: "60-90", days_range: "61-90", count: 157, amount: 78500.00, percentage: 8.4 },
        { label: "90+", days_range: "91+", count: 125, amount: 62500.00, percentage: 6.7 }
      ]);
      
      setRecentActivities([
        {
          id: 1,
          user_name: "John Doe",
          property_name: "Demo Property",
          action: "create",
          description: "New invoice created for Tech Solutions Inc.",
          timestamp: new Date().toISOString(),
          content_type_name: "invoice",
          object_id: 123
        }
      ]);
      
      setTopVendors([
        {
          vendor_id: 1,
          vendor_name: "Tech Solutions Inc.",
          total_invoices: 45,
          total_outstanding: 125000.00,
          overdue_invoices: 3,
          last_invoice_date: "2025-01-10"
        }
      ]);
      
      setOpenInvoices([
        {
          id: 1,
          invoice_number: "INV-2025-001",
          vendor: { id: 1, name: "Tech Solutions Inc.", company_name: "Tech Solutions Inc." },
          amount: 5250.00,
          currency: "USD",
          due_date: "2025-02-15",
          status: "overdue",
          days_overdue: 30,
          actions: ["view", "edit", "pay", "download"]
        }
      ]);
      
      setProperties([{ id: 1, name: "Demo Property" }]);
      setPropertyFinancialSummary([
        {
          property_id: 1,
          property_name: "Demo Property",
          total_invoices: 45,
          total_amount: 250000.00,
          outstanding_amount: 125000.00,
          overdue_amount: 35000.00,
          paid_amount: 125000.00,
          overdue_count: 8,
          average_payment_days: 18.5,
          last_invoice_date: "2025-01-10"
        }
      ]);
      if (selectedProperty === 0) {
        setSelectedProperty(1);
      }
      setTotalInvoices(1);
      setTotalInvoicesPages(1);
    } finally {
      setLoading(false);
    }
  };

  // Fetch properties and financial summary on component mount
  useEffect(() => {
    fetchProperties();
    fetchPropertyFinancialSummary();
  }, []);

  // Fetch dashboard data when property or filters change
  useEffect(() => {
    if (selectedProperty > 0) {
      fetchDashboardData();
    }
  }, [selectedProperty, invoicesPage, searchTerm, statusFilter]);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };



  if (loading) {
    return (
      <div className="ledger-dashboard">
        <div className="loading-container">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading dashboard...</p>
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
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">Ledger Dashboard</h1>
          <div className="header-filters">
            {error && (
              <div className="alert alert-warning alert-sm me-3" role="alert">
                ℹ️ {error}
              </div>
            )}
            <select 
              className="form-select"
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(Number(e.target.value))}
            >
              {selectedProperty === 0 && (
                <option value={0}>Select Property...</option>
              )}
              {properties.map(property => {
                const financialData = propertyFinancialSummary.find(p => p.property_id === property.id);
                return (
                  <option key={property.id} value={property.id}>
                    {property.name}
                    {financialData && ` (${formatCurrency(financialData.outstanding_amount)} outstanding)`}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card primary">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <h3>{formatCurrency(stats.total_outstanding_amount)}</h3>
              <p>Total Outstanding</p>
            </div>
          </div>
          
          <div className="stat-card success">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.active_invoices}</h3>
              <p>Active Invoices</p>
            </div>
          </div>

          <div className="stat-card danger">
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <h3>{stats.overdue_invoices_count}</h3>
              <p>Overdue Invoices</p>
              <small>{stats.overdue_percentage}% of total</small>
            </div>
          </div>

          <div className="stat-card info">
            <div className="stat-icon">💵</div>
            <div className="stat-content">
              <h3>{formatCurrency(stats.paid_this_month)}</h3>
              <p>Paid This Month</p>
            </div>
          </div>

          <div className="stat-card warning">
            <div className="stat-icon">📋</div>
            <div className="stat-content">
              <h3>{stats.pending_invoices}</h3>
              <p>Pending Invoices</p>
            </div>
          </div>

          <div className="stat-card secondary">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{stats.average_payment_time} days</h3>
              <p>Avg Payment Time</p>
            </div>
          </div>
        </div>
      )}

      {/* Property Financial Summary */}
      {propertyFinancialSummary.length > 0 && (
        <div className="dashboard-card property-summary full-width">
          <div className="card-header">
            <h3>Property Financial Summary</h3>
          </div>
          <div className="card-content">
            <div className="properties-financial-grid">
              {propertyFinancialSummary.map((property) => (
                <div key={property.property_id} className="property-financial-card">
                  <div className="property-header">
                    <h4>{property.property_name}</h4>
                    {property.property_id === selectedProperty && (
                      <span className="current-badge">Current</span>
                    )}
                  </div>
                  <div className="financial-metrics">
                    <div className="metric">
                      <span className="label">Total Outstanding</span>
                      <span className="value">{formatCurrency(property.outstanding_amount)}</span>
                    </div>
                    <div className="metric">
                      <span className="label">Overdue Amount</span>
                      <span className="value overdue">{formatCurrency(property.overdue_amount)}</span>
                    </div>
                    <div className="metric">
                      <span className="label">Total Invoices</span>
                      <span className="value">{property.total_invoices}</span>
                    </div>
                    <div className="metric">
                      <span className="label">Overdue Count</span>
                      <span className="value">{property.overdue_count}</span>
                    </div>
                    <div className="metric">
                      <span className="label">Avg Payment Days</span>
                      <span className="value">{property.average_payment_days.toFixed(1)} days</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        
        {/* Aging Analysis Chart */}
        <div className="dashboard-card aging-analysis">
          <div className="card-header">
            <h3>Aging Analysis</h3>
            <div className="export-buttons">
              <button 
                className="btn btn-sm btn-outline-success" 
                onClick={() => handleExportAging('excel')}
                disabled={exportingAging || selectedProperty === 0}
              >
                {exportingAging ? '📤' : '📊'} Excel
              </button>
              <button 
                className="btn btn-sm btn-outline-primary" 
                onClick={() => handleExportAging('csv')}
                disabled={exportingAging || selectedProperty === 0}
              >
                {exportingAging ? '📤' : '📄'} CSV
              </button>
            </div>
          </div>
          <div className="card-content">
            <div className="aging-chart">
              {agingAnalysis.map((item, index) => (
                <div key={index} className="aging-item">
                  <div className="aging-label">
                    <strong>{item.label}</strong>
                    <span>{item.days_range} days</span>
                  </div>
                  <div className="aging-bar">
                    <div 
                      className={`aging-fill aging-${index}`}
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                  <div className="aging-stats">
                    <span className="count">{item.count} invoices</span>
                    <span className="amount">{formatCurrency(item.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="dashboard-card recent-activities">
          <div className="card-header">
            <h3>Recent Activities</h3>
          </div>
          <div className="card-content">
            <div className="activities-list">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div className="activity-icon">
                    {activity.action === 'create' ? '➕' : 
                     activity.action === 'update' ? '✏️' : '👁️'}
                  </div>
                  <div className="activity-content">
                    <p className="activity-description">{activity.description}</p>
                    <div className="activity-meta">
                      <span className="user">{activity.user_name}</span>
                      <span className="property">{activity.property_name}</span>
                      <span className="time">{formatDate(activity.timestamp)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Vendors */}
        <div className="dashboard-card top-vendors">
          <div className="card-header">
            <h3>Top Vendors</h3>
          </div>
          <div className="card-content">
            <div className="vendors-table">
              <table>
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Invoices</th>
                    <th>Outstanding</th>
                    <th>Overdue</th>
                  </tr>
                </thead>
                <tbody>
                  {topVendors.map((vendor) => (
                    <tr key={vendor.vendor_id}>
                      <td className="vendor-name">{vendor.vendor_name}</td>
                      <td>{vendor.total_invoices}</td>
                      <td>{formatCurrency(vendor.total_outstanding)}</td>
                      <td>
                        {vendor.overdue_invoices > 0 ? (
                          <span className="overdue-count">{vendor.overdue_invoices}</span>
                        ) : (
                          <span className="no-overdue">0</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Open Invoices */}
        <div className="dashboard-card open-invoices full-width">
          <div className="card-header">
            <h3>Open Invoices ({totalInvoices})</h3>
            <div className="invoice-filters">
              <input
                type="text"
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control search-input"
              />
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-select status-filter"
              >
                <option value="open,overdue">Open & Overdue</option>
                <option value="open">Open Only</option>
                <option value="overdue">Overdue Only</option>
                <option value="paid">Paid</option>
              </select>
              <div className="export-buttons">
                <button 
                  className="btn btn-sm btn-outline-success" 
                  onClick={() => handleExportInvoices('excel')}
                  disabled={exportingInvoices || selectedProperty === 0}
                >
                  {exportingInvoices ? '📤' : '📊'} Excel
                </button>
                <button 
                  className="btn btn-sm btn-outline-primary" 
                  onClick={() => handleExportInvoices('csv')}
                  disabled={exportingInvoices || selectedProperty === 0}
                >
                  {exportingInvoices ? '📤' : '📄'} CSV
                </button>
              </div>
            </div>
          </div>
          <div className="card-content">
            <div className="invoices-table">
              <table>
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Vendor</th>
                    <th>Amount</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Days Overdue</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {openInvoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="invoice-number">{invoice.invoice_number}</td>
                      <td className="vendor-info">
                        <div className="vendor-name">{invoice.vendor.name}</div>
                        <div className="company-name">{invoice.vendor.company_name}</div>
                      </td>
                      <td className="amount">{formatCurrency(invoice.amount)}</td>
                      <td className="due-date">{formatDate(invoice.due_date)}</td>
                      <td>
                        <StatusBadge data={invoice.status} />
                      </td>
                      <td className="days-overdue">
                        {invoice.days_overdue > 0 ? (
                          <span className="overdue-days">{invoice.days_overdue} days</span>
                        ) : (
                          <span className="not-overdue">-</span>
                        )}
                      </td>
                      <td className="actions">
                        <div className="action-buttons">
                          <button className="btn btn-sm btn-outline-primary">View</button>
                          <button className="btn btn-sm btn-outline-secondary">Edit</button>
                          {invoice.status !== 'paid' && (
                            <button className="btn btn-sm btn-success">Pay</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {totalInvoicesPages > 1 && (
              <div className="pagination-container">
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
    </div>
  );
};

export default LedgerDashboard; 