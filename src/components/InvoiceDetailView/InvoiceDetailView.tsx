import React, { useState } from 'react';
import { Invoice } from '../../services/InvoiceManagement.service';
import { format } from 'date-fns';
import { BsDownload, BsPrinter, BsShare, BsThreeDotsVertical, BsPencil, BsTrash, BsCheck2, BsX, BsEye } from 'react-icons/bs';
import { generateInvoicePDF } from '../../utils/invoicePdfGenerator';
import InvoicePDFPreview from '../InvoicePDFPreview/InvoicePDFPreview';
import toast from 'react-hot-toast';
import './InvoiceDetailView.scss';

interface InvoiceDetailViewProps {
  invoice: Invoice;
  onEdit: () => void;
  onClose: () => void;
  onStatusChange: (newStatus: string) => void;
}

const InvoiceDetailView: React.FC<InvoiceDetailViewProps> = ({
  invoice,
  onEdit,
  onClose,
  onStatusChange,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [showPDFPreview, setShowPDFPreview] = useState(false);
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return '#28C76F';
      case 'overdue':
        return '#EA5455';
      case 'open':
        return '#FF9F43';
      case 'cancelled':
        return '#6E6B7B';
      default:
        return '#6E6B7B';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <BsCheck2 />;
      case 'cancelled':
        return <BsX />;
      default:
        return null;
    }
  };

  const formatCurrency = (amount: string, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(parseFloat(amount));
  };

  const calculateTax = (amount: string, taxRate: number = 0) => {
    const subtotal = parseFloat(amount);
    return (subtotal * taxRate / 100).toFixed(2);
  };

  const subtotal = parseFloat(invoice.amount);
  const taxAmount = parseFloat(calculateTax(invoice.amount, 0)); // Assuming 0% tax for now
  const total = subtotal + taxAmount;

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    toast.loading('Generating PDF...', { id: 'pdf-generate' });
    
    try {
      const success = await generateInvoicePDF(invoice);
      if (success) {
        toast.success('PDF downloaded successfully!', { id: 'pdf-generate' });
      } else {
        toast.error('Failed to generate PDF. Please try again.', { id: 'pdf-generate' });
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to generate PDF. Please try again.', { id: 'pdf-generate' });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="invoice-detail-view">
      {/* Header */}
      <div className="invoice-header">
        <div className="header-left">
          <button className="back-btn" onClick={onClose}>
            ← Back 
          </button>
          <div className="invoice-title">
            <h1> {invoice.invoice_number}</h1>
            <div 
              className="status-badge"
              style={{ backgroundColor: getStatusColor(invoice.status) }}
            >
              {getStatusIcon(invoice.status)}
              <span>{invoice.status.toUpperCase()}</span>
            </div>
          </div>
        </div>
        
        <div className="header-actions">
          <button className="action-btn secondary" onClick={() => setShowPDFPreview(true)}>
            <BsEye /> Preview
          </button>
          {/* <button className="action-btn secondary" onClick={() => window.print()}>
            <BsPrinter /> Print
          </button> */}
          <button 
            className="action-btn secondary" 
            onClick={handleDownloadPDF}
            disabled={isDownloading}
          >
            <BsDownload /> {isDownloading ? 'Generating...' : 'Download'}
          </button>
          <button className="action-btn secondary">
            <BsShare /> Share
          </button>
          <button className="action-btn primary" onClick={onEdit}>
            <BsPencil /> Edit
          </button>
          <div className="dropdown">
            <button className="action-btn more">
              <BsThreeDotsVertical />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="invoice-content">
        <div className="invoice-card">
          {/* Invoice Header Info */}
          <div className="invoice-info-header">
            <div className="company-info">
              <h2>Invoice</h2>
              <div className="invoice-meta">
                <div className="meta-row">
                  <span className="label">Invoice Number:</span>
                  <span className="value">{invoice.invoice_number}</span>
                </div>
                <div className="meta-row">
                  <span className="label">Invoice Date:</span>
                  <span className="value">{format(new Date(invoice.invoice_date), 'MMM dd, yyyy')}</span>
                </div>
                <div className="meta-row">
                  <span className="label">Due Date:</span>
                  <span className="value">{format(new Date(invoice.due_date), 'MMM dd, yyyy')}</span>
                </div>
                {invoice.days_overdue > 0 && (
                  <div className="meta-row overdue">
                    <span className="label">Days Overdue:</span>
                    <span className="value">{invoice.days_overdue} days</span>
                  </div>
                )}
              </div>
            </div>

            <div className="amount-summary">
              <div className="total-amount">
                <span className="currency">{invoice.currency}</span>
                <span className="amount">{formatCurrency(invoice.amount, invoice.currency)}</span>
              </div>
              <div className="amount-label">Amount Due</div>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="invoice-details">
            <div className="detail-section">
              <h3>Bill To</h3>
              <div className="vendor-info">
                <div className="vendor-name">{invoice.vendor_name}</div>
                <div className="property-name">{invoice.property_name}</div>
              </div>
            </div>

            {/* Invoice Items */}
            <div className="invoice-items">
              <h3>Invoice Items</h3>
              <div className="items-table">
                <div className="table-header">
                  <div className="col-description">Description</div>
                  <div className="col-quantity">Qty</div>
                  <div className="col-rate">Rate</div>
                  <div className="col-amount">Amount</div>
                </div>
                <div className="table-body">
                  <div className="table-row">
                    <div className="col-description">
                      <div className="item-description">
                        {invoice.description || 'Service/Product'}
                      </div>
                    </div>
                    <div className="col-quantity">1</div>
                    <div className="col-rate">{formatCurrency(invoice.amount, invoice.currency)}</div>
                    <div className="col-amount">{formatCurrency(invoice.amount, invoice.currency)}</div>
                  </div>
                </div>
              </div>

              {/* Totals */}
              <div className="invoice-totals">
                <div className="totals-section">
                  <div className="total-row">
                    <span className="total-label">Subtotal:</span>
                    <span className="total-value">{formatCurrency(invoice.amount, invoice.currency)}</span>
                  </div>
                  <div className="total-row">
                    <span className="total-label">Tax:</span>
                    <span className="total-value">{formatCurrency(taxAmount.toString(), invoice.currency)}</span>
                  </div>
                  <div className="total-row final">
                    <span className="total-label">Total:</span>
                    <span className="total-value">{formatCurrency(total.toString(), invoice.currency)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="invoice-notes">
                <h3>Notes</h3>
                <p>{invoice.notes}</p>
              </div>
            )}

            {/* Payment Status Actions */}
            {invoice.status === 'open' && (
              <div className="payment-actions">
                <h3>Mark as</h3>
                <div className="action-buttons">
                  <button 
                    className="status-action-btn paid"
                    onClick={() => onStatusChange('paid')}
                  >
                    <BsCheck2 /> Mark as Paid
                  </button>
                  <button 
                    className="status-action-btn cancelled"
                    onClick={() => onStatusChange('cancelled')}
                  >
                    <BsX /> Cancel Invoice
                  </button>
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="invoice-timeline">
              <h3>Invoice History</h3>
              <div className="timeline">
                <div className="timeline-item">
                  <div className="timeline-dot"></div>
                  <div className="timeline-content">
                    <div className="timeline-title">Invoice Created</div>
                    <div className="timeline-date">
                      {invoice.created_on ? format(new Date(invoice.created_on), 'MMM dd, yyyy at h:mm a') : 'N/A'}
                    </div>
                  </div>
                </div>
                {invoice.status === 'paid' && (
                  <div className="timeline-item">
                    <div className="timeline-dot paid"></div>
                    <div className="timeline-content">
                      <div className="timeline-title">Payment Received</div>
                      <div className="timeline-date">Recently</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Preview Modal */}
      <InvoicePDFPreview
        invoice={invoice}
        isOpen={showPDFPreview}
        onClose={() => setShowPDFPreview(false)}
      />
    </div>
  );
};

export default InvoiceDetailView; 