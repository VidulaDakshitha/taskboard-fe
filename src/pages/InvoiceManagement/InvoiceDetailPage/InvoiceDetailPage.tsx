import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import InvoiceDetailView from '../../../components/InvoiceDetailView/InvoiceDetailView';
import InvoiceForm from '../../../components/InvoiceForm/InvoiceForm';
import InvoiceManagementService, {
  Invoice,
  CreateInvoicePayload,
  UpdateInvoiceStatusPayload,
} from '../../../services/InvoiceManagement.service';
import VendorManagementService from '../../../services/VendorManagement.service';
import { GetAllPropertyApi } from '../../../services/PropertyManagement.service';
import Modal from '../../../components/Modal/Modal';
import { BsChevronCompactRight } from 'react-icons/bs';

const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [properties, setProperties] = useState<Array<{ id: number; name: string }>>([]);
  const [vendors, setVendors] = useState<Array<{ id: number; name: string }>>([]);
  const [currentPropertyId, setCurrentPropertyId] = useState<number>(1);

  useEffect(() => {
    if (id) {
      fetchInvoice();
      fetchProperties();
    }
  }, [id]);

  useEffect(() => {
    if (currentPropertyId) {
      fetchVendors();
    }
  }, [currentPropertyId]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const invoiceData = await InvoiceManagementService.getInvoiceById(Number(id));
      setInvoice(invoiceData);
      setError(null);
    } catch (err) {
      setError('Failed to fetch invoice details. Please try again.');
      console.error('Error fetching invoice:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProperties = async () => {
    try {
      const response = await GetAllPropertyApi();
      if (response && response.status === 100) {
        const propertyList = response.data.map((property: any) => ({
          id: property.id,
          name: property.name
        }));
        setProperties(propertyList);
        
        if (propertyList.length > 0) {
          setCurrentPropertyId(propertyList[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching properties:', err);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await VendorManagementService.getVendors({
        property_id: currentPropertyId,
        status: 'active',
        page: 1,
        limit: 100
      });
      
      if (response.status === 100 && response.data) {
        const vendorList = response.data.map(vendor => ({
          id: vendor.id,
          name: vendor.name
        }));
        setVendors(vendorList);
      }
    } catch (err) {
      console.error('Error fetching vendors:', err);
    }
  };

  const handleUpdateInvoice = async (data: CreateInvoicePayload) => {
    if (!invoice) return;
    try {
      await InvoiceManagementService.updateInvoiceStatus(invoice.id, {
        status: 'paid',
      });
      setShowForm(false);
      fetchInvoice(); // Refresh invoice data
    } catch (err) {
      setError('Failed to update invoice. Please try again.');
    }
  };

  const handleEditInvoice = () => {
    setShowForm(true);
  };

  const handleCloseDetailView = () => {
    navigate('/invoice-management');
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!invoice) return;
    
    try {
      const payload: UpdateInvoiceStatusPayload = {
        status: newStatus as 'paid' | 'cancelled',
      };
      await InvoiceManagementService.updateInvoiceStatus(invoice.id, payload);
      
      // Update local state
      setInvoice({ ...invoice, status: newStatus as any });
    } catch (err) {
      setError('Failed to update invoice status. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="invoice-management fade-in">
        <div className="row mb-4">
          <div className="col-12 col-md-8 col-lg-8 d-flex">
            <p className="breadcrumb pe-2">Ledger Board</p>
            <BsChevronCompactRight/>
            <p className="breadcrumb ps-2">Invoice Management</p>
            <BsChevronCompactRight/>
            <p className="breadcrumb ps-2">Invoice Details</p>
          </div>
        </div>
        
        <div className="content-wrapper">
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="invoice-management fade-in">
        <div className="row mb-4">
          <div className="col-12 col-md-8 col-lg-8 d-flex">
            <p className="breadcrumb pe-2">Ledger Board</p>
            <BsChevronCompactRight/>
            <p className="breadcrumb ps-2">Invoice Management</p>
            <BsChevronCompactRight/>
            <p className="breadcrumb ps-2">Invoice Details</p>
          </div>
        </div>
        
        <div className="content-wrapper">
          <div className="error-alert">
            <span>{error || 'Invoice not found'}</span>
            <button onClick={handleCloseDetailView}>← Back to Invoices</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <InvoiceDetailView
        invoice={invoice}
        onEdit={handleEditInvoice}
        onClose={handleCloseDetailView}
        onStatusChange={handleStatusChange}
      />

      <Modal
        show={showForm}
        toggleModal={() => setShowForm(false)}
        title="Edit Invoice"
        is_title={true}
      >
        <InvoiceForm
          invoice={invoice}
          onSubmit={handleUpdateInvoice}
          onCancel={() => setShowForm(false)}
          properties={properties}
          vendors={vendors}
        />
      </Modal>
    </>
  );
};

export default InvoiceDetailPage; 