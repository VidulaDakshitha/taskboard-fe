import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsChevronCompactRight } from 'react-icons/bs';
import './VendorTemplateManagement.scss';
import { Table } from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import applybtn from '../../../assets/apply-btn.png';
import resetbtn from '../../../assets/load.png';
import templateBtn from '../../../assets/template-btn.png';

const VendorTemplateManagement: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Table data and pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [dataCount, setDataCount] = useState(0);
  const [templateData, setTemplateData] = useState<any[]>([]);

  // Filter states
  const [searchName, setSearchName] = useState('');
  const [searchStatus, setSearchStatus] = useState('');
  const [isReset, setIsReset] = useState(false);

  // Table configuration
  const headers = ['Template Name', 'Description', 'Status', 'Created Date', 'Action'];
  const keys = ['name', 'description', 'status', 'created_date'];

  useEffect(() => {
    fetchTemplates();
  }, [currentPage, isReset]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      // TODO: Implement vendor template API call
      // Mock data for now
      const mockData = [
        {
          id: 1,
          name: 'Standard Vendor Template',
          description: 'Default template for vendor management',
          status: 'Active',
          created_date: '2024-01-15'
        },
        {
          id: 2,
          name: 'Service Provider Template',
          description: 'Template for service provider vendors',
          status: 'Active',
          created_date: '2024-01-10'
        }
      ];
      
      setTemplateData(mockData);
      setDataCount(mockData.length);
      setError(null);
    } catch (err) {
      setError('Failed to fetch vendor templates');
      console.error('Error fetching vendor templates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (rowData: { [key: string]: any }) => {
    navigate(`/vendor-template/${rowData.id}`);
  };

  const handleCreateTemplate = () => {
    navigate('/create-vendor-template');
  };

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const searchUsingFilters = () => {
    fetchTemplates();
  };

  const resetFilters = () => {
    setSearchName('');
    setSearchStatus('');
    setIsReset(!isReset);
  };

  const renderActionButton = (row: { [key: string]: any }) => {
    return (
      <div className='d-flex'>
        <button 
          className='view-btn ms-2' 
          onClick={() => handleActionClick(row)}
        >
          View
        </button>
        <button 
          className='view-btn ms-2' 
          onClick={() => console.log('Edit template', row.id)}
        >
          Edit
        </button>
      </div>
    );
  };

  return (
    <div className="vendor-template-management fade-in">
      <div className="row mb-4">
        <div className="col-12 col-md-8 col-lg-8 d-flex">
          <p className="breadcrumb pe-2">Vendor Management</p>
          <BsChevronCompactRight/>
          <p className="breadcrumb ps-2">Vendor Template</p>
        </div>

        <div className="col-12 col-md-4 col-lg-4 d-flex justify-content-end">
          <button 
            type="button" 
            className="register-modal-btn" 
            onClick={handleCreateTemplate}
          > 
            <span className='pe-2'><img src={templateBtn} /></span>
            New Template
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="filter-box mt-3">
        <div className="d-flex justify-content-between pb-2">
          <div className="row w-100">
            <div className="col-6 col-md-3 col-lg-3">
              <label className="filter-label">Template Name</label>
              <input 
                value={searchName} 
                onChange={(e) => setSearchName(e.target.value)} 
                className="mt-1 filter-select" 
                placeholder="Enter template name" 
              />
            </div>

            <div className="col-6 col-md-3 col-lg-3">
              <label className="filter-label">Status</label>
              <select 
                value={searchStatus} 
                onChange={(e) => setSearchStatus(e.target.value)} 
                className="mt-1 filter-select"
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <div className="d-flex">
              <button 
                onClick={searchUsingFilters} 
                type="button" 
                className="apply-btn me-2"
              >
                <span className='pe-2'><img src={applybtn} /></span>
                Apply
              </button>
              <span onClick={resetFilters} style={{cursor:'pointer'}}>
                <img width={35} className="img-fluid" src={resetbtn}/>
              </span>
            </div>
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
          <>
            <Table 
              headers={headers} 
              data={templateData} 
              renderButton={renderActionButton} 
              keys={keys} 
              isActionButton={true}
            />
            <Pagination 
              itemsPerPage={itemsPerPage} 
              count={dataCount} 
              currentPage={currentPage} 
              onPageChange={handlePageChange} 
            />
          </>
        )}
      </div>
    </div>
  );
};

export default VendorTemplateManagement; 