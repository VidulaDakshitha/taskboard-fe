import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import VendorDetailView from '../../../components/VendorDetailView/VendorDetailView';
import VendorForm from '../../../components/VendorForm/VendorForm';
import VendorManagementService, {
  Vendor,
  UpdateVendorPayload,
} from '../../../services/VendorManagement.service';
import { GetAllPropertyApi } from '../../../services/PropertyManagement.service';
import Modal from '../../../components/Modal/Modal';
import { BsChevronCompactRight } from 'react-icons/bs';

const VendorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [properties, setProperties] = useState<Array<{ id: number; name: string }>>([]);

  useEffect(() => {
    if (id) {
      fetchVendor();
      fetchProperties();
    }
  }, [id]);

  const fetchVendor = async () => {
    try {
      setLoading(true);
      const response = await VendorManagementService.getVendorById(Number(id));
      if (response.status === 100) {
        setVendor(response.data);
        setError(null);
      } else {
        throw new Error('Failed to fetch vendor details');
      }
    } catch (err) {
      setError('Failed to fetch vendor details. Please try again.');
      console.error('Error fetching vendor:', err);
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
      }
    } catch (err) {
      console.error('Error fetching properties:', err);
    }
  };

  const handleUpdateVendor = async (data: UpdateVendorPayload) => {
    if (!vendor) return;
    try {
      const updatedVendor = await VendorManagementService.updateVendor(vendor.id, data);
      setVendor(updatedVendor);
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError('Failed to update vendor. Please try again.');
      console.error('Error updating vendor:', err);
    }
  };

  const handleEditVendor = () => {
    setShowForm(true);
  };

  const handleCloseDetailView = () => {
    navigate('/vendor-management');
  };

  if (loading) {
    return (
      <div className="vendor-management fade-in">
        <div className="row mb-4">
          <div className="col-12 col-md-8 col-lg-8 d-flex">
            <p className="breadcrumb pe-2">Ledger Board</p>
            <BsChevronCompactRight/>
            <p className="breadcrumb ps-2">Vendor Management</p>
            <BsChevronCompactRight/>
            <p className="breadcrumb ps-2">Vendor Details</p>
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

  if (error || !vendor) {
    return (
      <div className="vendor-management fade-in">
        <div className="row mb-4">
          <div className="col-12 col-md-8 col-lg-8 d-flex">
            <p className="breadcrumb pe-2">Ledger Board</p>
            <BsChevronCompactRight/>
            <p className="breadcrumb ps-2">Vendor Management</p>
            <BsChevronCompactRight/>
            <p className="breadcrumb ps-2">Vendor Details</p>
          </div>
        </div>
        
        <div className="content-wrapper">
          <div className="error-alert">
            <span>{error || 'Vendor not found'}</span>
            <button onClick={handleCloseDetailView}>← Back to Vendors</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <VendorDetailView
        vendor={vendor}
        onEdit={handleEditVendor}
        onClose={handleCloseDetailView}
      />

      <Modal
        show={showForm}
        toggleModal={() => setShowForm(false)}
        title="Edit Vendor"
        is_title={true}
      >
        <VendorForm
          vendor={vendor}
          onSubmit={handleUpdateVendor}
          onCancel={() => setShowForm(false)}
          properties={properties}
        />
      </Modal>
    </>
  );
};

export default VendorDetailPage; 