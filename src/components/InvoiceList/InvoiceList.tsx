import React, { useState, useEffect } from 'react';
import { Table } from '../Table/Table';
import { Invoice } from '../../services/InvoiceManagement.service';
import { format } from 'date-fns';
import { BsDownload } from 'react-icons/bs';
import { generateInvoicePDF } from '../../utils/invoicePdfGenerator';
import toast from 'react-hot-toast';
import './InvoiceList.scss';

interface InvoiceListProps {
  invoices: Invoice[];
  onViewInvoice: (invoice: Invoice) => void;
  onEditInvoice: (invoice: Invoice) => void;
  onStatusChange: (invoice: Invoice, newStatus: string) => void;
}

const InvoiceList: React.FC<InvoiceListProps> = ({
  invoices,
  onViewInvoice,
  onEditInvoice,
  onStatusChange,
}) => {
  const [downloadingInvoices, setDownloadingInvoices] = useState<number[]>([]);

  const handleDownloadPDF = async (invoice: Invoice) => {
    setDownloadingInvoices(prev => [...prev, invoice.id]);
    toast.loading('Generating PDF...', { id: `pdf-${invoice.id}` });
    
    try {
      const success = await generateInvoicePDF(invoice);
      if (success) {
        toast.success('PDF downloaded successfully!', { id: `pdf-${invoice.id}` });
      } else {
        toast.error('Failed to generate PDF', { id: `pdf-${invoice.id}` });
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to generate PDF', { id: `pdf-${invoice.id}` });
    } finally {
      setDownloadingInvoices(prev => prev.filter(id => id !== invoice.id));
    }
  };
  const headers = [
    'Invoice Number',
    'Vendor',
    'Property',
    'Amount',
    'Due Date',
    'Status',
    'Days Overdue',
    'Actions'
  ];

  const keys = [
    'invoice_number',
    'vendor_name',
    'property_name',
    'formatted_amount',
    'formatted_due_date',
    'status',
    'days_overdue',
    'actions'
  ];

  const formatInvoices = (invoices: Invoice[]) => {
    return invoices.map(invoice => ({
      ...invoice,
      description: invoice.description || 'N/A',
      invoice_number: (
        <span 
          className="clickable-invoice-number"
          onClick={() => onViewInvoice(invoice)}
        >
          {invoice.invoice_number}
        </span>
      ),
      formatted_amount: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: invoice.currency,
      }).format(parseFloat(invoice.amount)),
      formatted_due_date: format(new Date(invoice.due_date), 'MMM dd, yyyy'),
      actions: (
        <div className="d-flex gap-2">
          <button
            className="view-btn"
            onClick={() => onEditInvoice(invoice)}
          >
            Edit
          </button>
          <button
            className="view-btn download-btn"
            onClick={() => handleDownloadPDF(invoice)}
            disabled={downloadingInvoices.includes(invoice.id)}
          >
            {downloadingInvoices.includes(invoice.id) ? (
              'Downloading...'
            ) : (
              <>
                <BsDownload /> PDF
              </>
            )}
          </button>
        </div>
      )
    }));
  };

  return (
    <div className="invoice-list">
      <Table
        headers={headers}
        data={formatInvoices(invoices)}
        keys={keys}
        isActionButton={false}
      />
    </div>
  );
};

export default InvoiceList; 