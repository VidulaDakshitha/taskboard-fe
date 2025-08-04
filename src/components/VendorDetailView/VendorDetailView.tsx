import React, { useState, useEffect } from 'react';
import { Vendor } from '../../services/VendorManagement.service';
import InvoiceManagementService, { Invoice } from '../../services/InvoiceManagement.service';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { format } from 'date-fns';
import { BsChevronCompactRight } from 'react-icons/bs';
import './VendorDetailView.scss';

interface VendorDetailViewProps {
  vendor: Vendor;
  onClose: () => void;
  onEdit: () => void;
}

const VendorDetailView: React.FC<VendorDetailViewProps> = ({ vendor, onClose, onEdit }) => {
  const [loading, setLoading] = useState(false);

  // Generate payment data from vendor's financial summary
  const generatePaymentData = () => {
    if (!vendor.financial_summary) {
      return [
        { name: 'Paid', value: 0, color: '#28C76F' },
        { name: 'Outstanding', value: 0, color: '#EA5455' },
        { name: 'Overdue', value: 0, color: '#FF9F43' }
      ];
    }

    const { total_paid, total_outstanding, total_overdue } = vendor.financial_summary;
    
    return [
      { name: 'Paid', value: total_paid, color: '#28C76F' },
      { name: 'Outstanding', value: total_outstanding, color: '#EA5455' },
      { name: 'Overdue', value: total_overdue, color: '#FF9F43' }
    ];
  };

  const paymentData = generatePaymentData();
  const totalAmount = vendor.financial_summary?.total_invoice_amount || paymentData.reduce((sum, item) => sum + item.value, 0);

  // Use vendor's recent invoices if available
  const recentInvoices = vendor.recent_invoices || [];

  const getStatusBadge = (status: string, daysOverdue: number) => {
    let className = 'status-badge ';
    switch (status) {
      case 'paid':
        className += 'status-paid';
        break;
      case 'open':
        className += daysOverdue > 0 ? 'status-overdue' : 'status-open';
        break;
      case 'overdue':
        className += 'status-overdue';
        break;
      case 'cancelled':
        className += 'status-cancelled';
        break;
      default:
        className += 'status-open';
    }
    return <span className={className}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
  };

  const formatCurrency = (amount: string | number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(typeof amount === 'string' ? parseFloat(amount) : amount);
  };

  const renderCustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="chart-tooltip">
          <p className="tooltip-label">{data.name}</p>
          <p className="tooltip-value">{formatCurrency(data.value)}</p>
          <p className="tooltip-percentage">
            {((data.value / totalAmount) * 100).toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="vendor-detail-view fade-in">
      {/* Breadcrumb Navigation */}
      <div className="row mb-4">
        <div className="col-12 col-md-8 col-lg-8 d-flex">
          <p className="breadcrumb pe-2">Ledger Board</p>
          <BsChevronCompactRight/>
          <p className="breadcrumb ps-2">Vendor Management</p>
          <BsChevronCompactRight/>
          <p className="breadcrumb ps-2">Vendor Details</p>
        </div>
        <div className="col-12 col-md-4 col-lg-4 d-flex justify-content-end">
          <button className="back-btn" onClick={onClose}>
            ← Back to Vendors
          </button>
        </div>
      </div>

      <div className="vendor-detail-header">
        <div className="header-left">
          <h2 className="vendor-name">{vendor.name}</h2>
          <p className="vendor-company">{vendor.company_name}</p>
        </div>
        <div className="header-actions">
          <button className="edit-btn" onClick={onEdit}>
            Edit 
          </button>
        </div>
      </div>

      <div className="vendor-detail-content">
        {/* Vendor Information Section */}
        <div className="info-section">
          <h3 className="section-title">Vendor Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Contact Person</label>
              <span>{vendor.contact_person || 'N/A'}</span>
            </div>
            <div className="info-item">
              <label>Email</label>
              <span>{vendor.email}</span>
            </div>
            <div className="info-item">
              <label>Phone</label>
              <span>{vendor.phone}</span>
            </div>
            <div className="info-item">
              <label>Property</label>
              <span>{vendor.property_name}</span>
            </div>
            <div className="info-item">
              <label>Status</label>
              <span className={`vendor-status ${vendor.status}`}>
                {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
              </span>
            </div>
            <div className="info-item">
              <label>Address</label>
              <span>{vendor.address || 'N/A'}</span>
            </div>
            {vendor.financial_summary && (
              <>
                <div className="info-item">
                  <label>Total Invoice Amount</label>
                  <span>{formatCurrency(vendor.financial_summary.total_invoice_amount)}</span>
                </div>
                <div className="info-item">
                  <label>Total Paid</label>
                  <span>{formatCurrency(vendor.financial_summary.total_paid)}</span>
                </div>
                <div className="info-item">
                  <label>Total Outstanding</label>
                  <span>{formatCurrency(vendor.financial_summary.total_outstanding)}</span>
                </div>
                <div className="info-item">
                  <label>Total Overdue</label>
                  <span>{formatCurrency(vendor.financial_summary.total_overdue)}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Payment Analytics Section */}
        <div className="analytics-section">
          <h3 className="section-title">Payment Analytics</h3>
          <div className="analytics-content">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={paymentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {paymentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={renderCustomTooltip} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="analytics-summary">
              <div className="summary-item">
                <div className="summary-label">Total Amount</div>
                <div className="summary-value total">{formatCurrency(totalAmount)}</div>
              </div>
              {paymentData.map((item, index) => (
                <div key={index} className="summary-item">
                  <div className="summary-indicator" style={{ backgroundColor: item.color }}></div>
                  <div className="summary-label">{item.name}</div>
                  <div className="summary-value">{formatCurrency(item.value)}</div>
                  <div className="summary-percentage">
                    ({((item.value / totalAmount) * 100).toFixed(1)}%)
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Invoices Section */}
        <div className="invoices-section">
          <h3 className="section-title">Recent Invoices</h3>
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
            </div>
          ) : (
            <div className="invoices-table">
              <div className="table-header">
                <div className="table-col">Invoice #</div>
                <div className="table-col">Amount</div>
                <div className="table-col">Due Date</div>
                <div className="table-col">Status</div>
                <div className="table-col">Template</div>
              </div>
              {recentInvoices.map((invoice) => (
                <div key={invoice.id} className="table-row">
                  <div className="table-col">{invoice.invoice_number}</div>
                  <div className="table-col">{formatCurrency(invoice.amount, invoice.currency)}</div>
                  <div className="table-col">{format(new Date(invoice.due_date), 'MMM dd, yyyy')}</div>
                  <div className="table-col">{getStatusBadge(invoice.status, invoice.days_overdue)}</div>
                  <div className="table-col">{invoice.invoice_template_name}</div>
                </div>
              ))}
              {recentInvoices.length === 0 && (
                <div className="no-data">
                  <p>No invoices found for this vendor</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorDetailView; 