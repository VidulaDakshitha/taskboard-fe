import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsChevronCompactRight } from 'react-icons/bs';
import './InvoiceTemplateManagement.scss';
import { Table } from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import applybtn from '../../../assets/apply-btn.png';
import resetbtn from '../../../assets/load.png';
import templateBtn from '../../../assets/template-btn.png';

const InvoiceTemplateManagement: React.FC = () => {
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
    setLoading(true);
    try {
      // TODO: Replace with actual API call when invoice template service is available
      // Placeholder data for now
      const mockData = [
        {
          id: 1,
          name: 'Standard Invoice Template',
          description: 'Default template for standard invoices',
          status: 'Active',
          created_date: '2024-01-15',
        },
        {
          id: 2,
          name: 'Service Invoice Template',
          description: 'Template for service-based invoices',
          status: 'Active',
          created_date: '2024-01-20',
        },
        {
          id: 3,
          name: 'Recurring Invoice Template',
          description: 'Template for recurring billing',
          status: 'Inactive',
          created_date: '2024-01-25',
        },
      ];

      // Apply client-side filtering
      let filteredData = mockData;
      
      if (searchName) {
        filteredData = filteredData.filter(template =>
          template.name.toLowerCase().includes(searchName.toLowerCase()) ||
          template.description.toLowerCase().includes(searchName.toLowerCase())
        );
      }

      if (searchStatus) {
        filteredData = filteredData.filter(template =>
          template.status.toLowerCase() === searchStatus.toLowerCase()
        );
      }

      setTemplateData(filteredData);
      setDataCount(filteredData.length);
      setError(null);
    } catch (err) {
      setError('Failed to fetch invoice templates. Please try again later.');
      console.error('Error fetching templates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (rowData: { [key: string]: any }) => {
    // Navigate to template details/edit page
    console.log('View/Edit template:', rowData);
    // navigate(`/invoice-template/${rowData.id}`);
  };

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const searchUsingFilters = () => {
    fetchTemplates();
  };

  const resetBtn = () => {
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
          className='edit-btn ms-2' 
          onClick={() => handleActionClick(row)}
        >
          Edit
        </button>
      </div>
    );
  };

  return (
    <div className='main-content fade-in'>
      <div className="row">
        <div className="col-12 col-md-8 col-lg-8 d-flex">
          <p className="breadcrumb pe-2">Invoice Management</p>
          <BsChevronCompactRight/>
          <p className="breadcrumb ps-2">Invoice Template Management</p>
        </div>
        <div className="col-12 col-md-4 col-lg-4 d-flex justify-content-end">
          <button 
            type="button" 
            className="create-template-btn"
            onClick={() => navigate('/create-invoice-template')}
          >
            <span className='pe-2'><img src={templateBtn} alt="template" /></span>
            Create Invoice Template
          </button>
        </div>
      </div>

      <div className="filter-box mt-3">
        <div className="d-flex justify-content-between pb-2">
          <div className="row w-100">
            <div className="col-lg-3 col-md-6 col-12 mb-2">
              <input
                type="text"
                className="filter-input"
                placeholder="Search by template name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
            <div className="col-lg-3 col-md-6 col-12 mb-2">
              <select
                className="filter-select"
                value={searchStatus}
                onChange={(e) => setSearchStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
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
                <span className='pe-2'><img src={applybtn} alt="apply" /></span>
                Apply
              </button>
              <span onClick={resetBtn} style={{cursor:'pointer'}}>
                <img width={35} className="img-fluid" src={resetbtn} alt="reset"/>
              </span>
            </div>
          </div>    
        </div>

        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center mt-4">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <>
            <Table
              headers={headers}
              data={templateData}
              keys={keys}
              renderButton={renderActionButton}
              isActionButton={true}
            />
            
            <Pagination
              count={dataCount}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default InvoiceTemplateManagement; 