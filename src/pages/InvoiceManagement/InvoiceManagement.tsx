import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// import { Add as AddIcon } from '@mui/icons-material';
import InvoiceList from '../../components/InvoiceList/InvoiceList';
import InvoiceForm from '../../components/InvoiceForm/InvoiceForm';
import InvoiceManagementService, {
  Invoice,
  CreateInvoicePayload,
  UpdateInvoiceStatusPayload,
} from '../../services/InvoiceManagement.service';
import VendorManagementService from '../../services/VendorManagement.service';
import { GetAllPropertyApi } from '../../services/PropertyManagement.service';
import Modal from '../../components/Modal/Modal';
import './InvoiceManagement.scss';
import { BsChevronCompactRight } from 'react-icons/bs';
import Select from 'react-select';
import applybtn from "../../assets/apply-btn.png";
import resetbtn from "../../assets/load.png";

const InvoiceManagement: React.FC = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | undefined>();
  const [properties, setProperties] = useState<Array<{ id: number; name: string }>>([]);
  const [vendors, setVendors] = useState<Array<{ id: number; name: string }>>([]);
  const [currentPropertyId, setCurrentPropertyId] = useState<number>(1); // Default property, should come from context

  // Filter states
  const [searchName, setSearchName] = useState('');
  const [searchProperty, setSearchProperty] = useState('');
  const [isReset, setIsReset] = useState(false);

  const customStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      boxShadow: state.isFocused ? 'none' : 'none',
      borderColor: state.isFocused ? 'transparent' : 'transparent',
      "&:hover": {
        borderColor: state.isFocused ? 'transparent' : 'transparent'
      }
    })
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    fetchInvoices();
    if (currentPropertyId) {
      fetchVendors();
    }
  }, [isReset]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      
      // Build params object, only include property_id if searchProperty is selected
      const params: any = {
        page: 1,
        limit: 100
      };
      
      if (searchProperty) {
        params.property_id = searchProperty;
      }

      const response = await InvoiceManagementService.getInvoices(params);
      
      if (response.status === 100 && response.data) {
        let filteredInvoices = response.data;
        
        // Client-side filtering for invoice number/description if provided
        if (searchName) {
          filteredInvoices = filteredInvoices.filter((invoice: Invoice) =>
            invoice.invoice_number.toLowerCase().includes(searchName.toLowerCase()) ||
            (invoice.description && invoice.description.toLowerCase().includes(searchName.toLowerCase())) ||
            invoice.vendor_name.toLowerCase().includes(searchName.toLowerCase())
          );
        }
        
        setInvoices(filteredInvoices);
      } else {
        setError('Failed to fetch invoices');
      }
      setError(null);
    } catch (err) {
      setError('Failed to fetch invoices. Please try again later.');
      console.error('Error fetching invoices:', err);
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
        
        // Set the first property as current if available
        if (propertyList.length > 0) {
          setCurrentPropertyId(propertyList[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching properties:', err);
      setError('Failed to fetch properties');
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

  const handleCreateInvoice = async (data: CreateInvoicePayload) => {
    try {
      await InvoiceManagementService.createInvoice(data);
      setShowForm(false);
      fetchInvoices();
    } catch (err) {
      setError('Failed to create invoice. Please try again.');
    }
  };

  const handleUpdateInvoice = async (data: CreateInvoicePayload) => {
    if (!selectedInvoice) return;
    try {
      await InvoiceManagementService.updateInvoiceStatus(selectedInvoice.id, {
        status: 'paid',
      });
      setShowForm(false);
      setSelectedInvoice(undefined);
      fetchInvoices();
    } catch (err) {
      setError('Failed to update invoice. Please try again.');
    }
  };

  const handleViewInvoice = (invoice: Invoice) => {
    navigate(`/invoice-management/${invoice.id}`);
  };

  const handleEditInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowForm(true);
  };

  const handleStatusChange = async (invoice: Invoice, newStatus: string) => {
    try {
      const payload: UpdateInvoiceStatusPayload = {
        status: newStatus as 'paid' | 'cancelled',
      };
      await InvoiceManagementService.updateInvoiceStatus(invoice.id, payload);
      fetchInvoices();
    } catch (err) {
      setError('Failed to update invoice status. Please try again.');
    }
  };

  const searchUsingFilters = () => {
    fetchInvoices();
  };

  const resetBtn = () => {
    setSearchName('');
    setSearchProperty('');
    setIsReset(!isReset);
  };

  const propertyOptions = properties?.map((property: any) => ({
    value: property.id,
    label: property.name
  }));

  return (
    <div className="invoice-management fade-in">
      <div className="row">
        <div className="col-12 col-md-8 col-lg-8 d-flex">
          <p className="breadcrumb pe-2">Ledger Board</p>
          <BsChevronCompactRight/>
          <p className="breadcrumb ps-2">Invoice Management</p>
        </div>

        <div className="col-12 col-md-4 col-lg-4 d-flex justify-content-end">
          <div>
            <button type="button" className="create-checklist-btn" onClick={() => setShowForm(true)}>+
              Create Invoice
            </button>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="filter-box mt-3">
        <div className="d-flex justify-content-between pb-2">
          <div className="row w-100"></div>
          <div>
            <div className="d-flex">
              <button onClick={searchUsingFilters} type="button" className="apply-btn me-2">
                <span className='pe-2'><img src={applybtn} /></span>
                Apply
              </button>
              <span onClick={resetBtn} style={{cursor:'pointer'}}>
                <img width={35} className="img-fluid" src={resetbtn}/>
              </span>
            </div>
          </div>    
        </div>

        <div className="row filter-margin">
          <div className="col-6 col-md-3 col-lg-3">
            <label className="filter-label">Invoice / Vendor</label>
            <input 
              value={searchName} 
              onChange={(e) => setSearchName(e.target.value)} 
              className="mt-1 filter-select" 
              placeholder="Search by invoice or vendor" 
            />
          </div>

          <div className="col-6 col-md-3 col-lg-3">
            <label className="filter-label">Property</label>
            <Select
              styles={customStyles}
              options={propertyOptions}
              value={propertyOptions && propertyOptions.find((option: any) => option.value === searchProperty)}
              isClearable={true}
              onChange={(selectedOption) => setSearchProperty(selectedOption ? selectedOption.value : '')}
              className="mt-1 filter-select"
              placeholder="Select Property"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="error-alert">
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="content-wrapper">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : (
          <InvoiceList
            invoices={invoices}
            onViewInvoice={handleViewInvoice}
            onEditInvoice={handleEditInvoice}
            onStatusChange={handleStatusChange}
          />
        )}
      </div>

      <Modal
        show={showForm}
        toggleModal={() => {
          setShowForm(false);
          setSelectedInvoice(undefined);
        }}
        title={selectedInvoice ? 'Edit Invoice' : 'Create New Invoice'}
        is_title={true}
      >
        <InvoiceForm
          invoice={selectedInvoice}
          onSubmit={selectedInvoice ? handleUpdateInvoice : handleCreateInvoice}
          onCancel={() => {
            setShowForm(false);
            setSelectedInvoice(undefined);
          }}
          properties={properties}
          vendors={vendors}
        />
      </Modal>
    </div>
  );
};

export default InvoiceManagement; 