import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { VendorList } from '../../components/VendorList/VendorList';
import VendorForm from '../../components/VendorForm/VendorForm';
import Modal from '../../components/Modal/Modal';
import VendorManagementService, { Vendor, CreateVendorPayload, UpdateVendorPayload } from '../../services/VendorManagement.service';
import { GetAllPropertyApi } from '../../services/PropertyManagement.service';
import './VendorManagement.scss';
import ReusableModal from '../../components/Modal/Modal';
import { BsChevronCompactRight } from 'react-icons/bs';
import Select from 'react-select';
import applybtn from "../../assets/apply-btn.png";
import resetbtn from "../../assets/load.png";

const VendorManagement: React.FC = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | undefined>();
  const [properties, setProperties] = useState<{ id: number; name: string }[]>([]);
  const [currentPropertyId, setCurrentPropertyId] = useState<number>(1); // Default property, should come from context

  // Filter states
  const [searchName, setSearchName] = useState('');
  const [searchProperty, setSearchProperty] = useState('');
  const [searchStatus, setSearchStatus] = useState('');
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
    fetchVendors();
  }, [isReset]);

  const fetchVendors = async () => {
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
      
      if (searchStatus) {
        params.status = searchStatus;
      }

      const response = await VendorManagementService.getVendors(params);
      
      if (response.status === 100 && response.data) {
        let filteredVendors = response.data;
        
        // Client-side filtering for name if provided
        if (searchName) {
          filteredVendors = filteredVendors.filter((vendor: Vendor) =>
            vendor.name.toLowerCase().includes(searchName.toLowerCase()) ||
            vendor.company_name.toLowerCase().includes(searchName.toLowerCase())
          );
        }
        
        setVendors(filteredVendors);
      } else {
        setError('Failed to fetch vendors');
      }
    } catch (err) {
      setError('Failed to fetch vendors');
      console.error('Error fetching vendors:', err);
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

  const handleCreateVendor = async (data: CreateVendorPayload) => {
    try {
      const newVendor = await VendorManagementService.createVendor(data);
      setVendors([...vendors, newVendor]);
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError('Failed to create vendor');
      console.error('Error creating vendor:', err);
    }
  };

  const handleUpdateVendor = async (id: number, data: UpdateVendorPayload) => {
    try {
      const updatedVendor = await VendorManagementService.updateVendor(id, data);
      setVendors(vendors.map(vendor => 
        vendor.id === id ? updatedVendor : vendor
      ));
      setShowForm(false);
      setSelectedVendor(undefined);
      setError(null);
    } catch (err) {
      setError('Failed to update vendor');
      console.error('Error updating vendor:', err);
    }
  };

  const handleViewVendor = (vendor: Vendor) => {
    navigate(`/vendor-management/${vendor.id}`);
  };

  const handleEditVendor = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setShowForm(true);
  };

  const handleFormSubmit = (data: CreateVendorPayload | UpdateVendorPayload) => {
    if (selectedVendor) {
      handleUpdateVendor(selectedVendor.id, data as UpdateVendorPayload);
    } else {
      handleCreateVendor(data as CreateVendorPayload);
    }
  };

  const searchUsingFilters = () => {
    fetchVendors();
  };

  const resetBtn = () => {
    setSearchName('');
    setSearchProperty('');
    setSearchStatus('');
    setIsReset(!isReset);
  };

  const propertyOptions = properties?.map((property: any) => ({
    value: property.id,
    label: property.name
  }));

  return (
    <div className="vendor-management fade-in">
      <div className="row mb-4">
        <div className="col-12 col-md-8 col-lg-8 d-flex">
          <p className="breadcrumb pe-2">Ledger Board</p>
          <BsChevronCompactRight/>
          <p className="breadcrumb ps-2">Vendor Management</p>
        </div>

        <div className="col-12 col-md-4 col-lg-4 d-flex justify-content-end">
          <div>
            <button type="button" className="create-checklist-btn" onClick={() => {
              setSelectedVendor(undefined);
              setShowForm(true);
            }}>+
              Create Vendor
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
            <label className="filter-label">Vendor Name</label>
            <input 
              value={searchName} 
              onChange={(e) => setSearchName(e.target.value)} 
              className="mt-1 filter-select" 
              placeholder="Enter vendor name" 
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
          <div className="loading-spinner" />
        ) : (
          <VendorList
            vendors={vendors}
            onView={handleViewVendor}
            onEdit={handleEditVendor}
          />
        )}
      </div>

      {showForm && (
        <ReusableModal
          title={selectedVendor ? 'Edit Vendor' : 'Add New Vendor'}
          show={showForm}
          toggleModal={() => {
            setShowForm(false);
            setSelectedVendor(undefined);
          }}
          is_title={true}
        >
          <VendorForm
            vendor={selectedVendor}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setSelectedVendor(undefined);
            }}
            properties={properties}
          />
        </ReusableModal>
      )}
    </div>
  );
};

export default VendorManagement; 