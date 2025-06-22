import React, { useState, useEffect } from 'react';
import { PDFViewer } from '@react-pdf/renderer';
import { Invoice } from '../../services/InvoiceManagement.service';
import InvoicePDFDocument from '../../utils/invoicePdfGenerator';
import { BsX, BsDownload } from 'react-icons/bs';
import { generateInvoicePDF } from '../../utils/invoicePdfGenerator';
import toast from 'react-hot-toast';
import './InvoicePDFPreview.scss';

interface InvoicePDFPreviewProps {
  invoice: Invoice;
  isOpen: boolean;
  onClose: () => void;
}

const InvoicePDFPreview: React.FC<InvoicePDFPreviewProps> = ({
  invoice,
  isOpen,
  onClose,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    toast.loading('Generating PDF...', { id: 'pdf-download' });
    
    try {
      const success = await generateInvoicePDF(invoice);
      if (success) {
        toast.success('PDF downloaded successfully!', { id: 'pdf-download' });
      } else {
        toast.error('Failed to generate PDF', { id: 'pdf-download' });
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to generate PDF', { id: 'pdf-download' });
    } finally {
      setIsDownloading(false);
    }
  };

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="pdf-preview-overlay">
      <div className="pdf-preview-modal">
        <div className="pdf-preview-header">
          <div className="header-title">
            <h3>Invoice PDF Preview</h3>
            <span className="invoice-number">{invoice.invoice_number}</span>
          </div>
          <div className="header-actions">
            <button
              className="action-btn download"
              onClick={handleDownload}
              disabled={isDownloading}
            >
              <BsDownload />
              {isDownloading ? 'Downloading...' : 'Download'}
            </button>
            <button className="action-btn close" onClick={onClose}>
              <BsX />
            </button>
          </div>
        </div>
        
        <div className="pdf-preview-content">
          <PDFViewer
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
            }}
          >
            <InvoicePDFDocument invoice={invoice} />
          </PDFViewer>
        </div>
      </div>
    </div>
  );
};

export default InvoicePDFPreview; 