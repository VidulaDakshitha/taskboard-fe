import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsChevronCompactRight } from 'react-icons/bs';
import './InvoiceTemplateManagement.scss';
import { Table } from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import applybtn from '../../../assets/apply-btn.png';
import resetbtn from '../../../assets/load.png';
import templateBtn from '../../../assets/template-btn.png';
import InvoiceTemplateManagementService from '../../../services/InvoiceTemplateManagement.service';
import NotificationModal from '../../../components/ConfirmationModal/ConfirmationModal';
import toast from 'react-hot-toast';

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

  // Modal states
  const [deleteShow, setDeleteModalShow] = useState(false);
  const [duplicateShow, setDuplicateModalShow] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [duplicateName, setDuplicateName] = useState('');
  const [duplicateDescription, setDuplicateDescription] = useState('');

  // Table configuration
  const headers = ['Template Name', 'Description', 'Status', 'Created Date', 'Action'];
  const keys = ['name', 'description', 'status', 'created_date'];

  useEffect(() => {
    fetchTemplates();
  }, [currentPage, isReset]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await InvoiceTemplateManagementService.getInvoiceTemplates({
        page: currentPage,
        limit: itemsPerPage,
        search: searchName
      });

      if (response.status === 100) {
        let filteredData = response.data;
        
        // Apply status filter if provided
        if (searchStatus) {
          filteredData = filteredData.filter(template =>
            template.is_active ? 'active' : 'inactive' === searchStatus.toLowerCase()
          );
        }

        // Transform data for table display
        const transformedData = filteredData.map(template => ({
          ...template,
          name: (
            <span 
              className="clickable-template-name"
              onClick={() => handleActionClick(template)}
            >
              {template.name}
            </span>
          ),
          status: template.is_active ? 'Active' : 'Inactive',
          created_date: template.created_on ? new Date(template.created_on).toLocaleDateString() : 'N/A'
        }));

        setTemplateData(transformedData);
        setDataCount(response.count);
      } else {
        setError('Failed to fetch invoice templates');
      }
    } catch (err) {
      setError('Failed to fetch invoice templates');
      console.error('Error fetching invoice templates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (rowData: { [key: string]: any }) => {
    navigate(`/invoice-template/${rowData.id}`);
  };

  const handleEditClick = (rowData: { [key: string]: any }) => {
    navigate(`/invoice-template/${rowData.id}`);
  };

  const handleDeleteClick = (rowData: { [key: string]: any }) => {
    setSelectedTemplate(rowData);
    setDeleteModalShow(true);
  };

  const handleDuplicateClick = (rowData: { [key: string]: any }) => {
    setSelectedTemplate(rowData);
    setDuplicateName(rowData.name + ' - Copy');
    setDuplicateDescription(rowData.description);
    setDuplicateModalShow(true);
  };

  const confirmDelete = async () => {
    if (!selectedTemplate) return;

    try {
      const response = await InvoiceTemplateManagementService.deleteInvoiceTemplate(selectedTemplate.id);
      
      if (response.status === 100) {
        toast.success('Template deleted successfully');
        fetchTemplates();
      } else {
        toast.error('Failed to delete template');
      }
    } catch (error) {
      toast.error('Failed to delete template');
      console.error('Error deleting template:', error);
    } finally {
      setDeleteModalShow(false);
      setSelectedTemplate(null);
    }
  };

  const confirmDuplicate = async () => {
    if (!selectedTemplate || !duplicateName.trim()) return;

    try {
      const response = await InvoiceTemplateManagementService.duplicateInvoiceTemplate(
        selectedTemplate.id,
        {
          name: duplicateName,
          description: duplicateDescription
        }
      );
      
      if (response.status === 100) {
        toast.success('Template duplicated successfully');
        fetchTemplates();
      } else {
        toast.error('Failed to duplicate template');
      }
    } catch (error) {
      toast.error('Failed to duplicate template');
      console.error('Error duplicating template:', error);
    } finally {
      setDuplicateModalShow(false);
      setSelectedTemplate(null);
      setDuplicateName('');
      setDuplicateDescription('');
    }
  };

  const handleCreateTemplate = () => {
    navigate('/create-invoice-template');
  };

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const searchUsingFilters = () => {
    setCurrentPage(1);
    fetchTemplates();
  };

  const resetFilters = () => {
    setSearchName('');
    setSearchStatus('');
    setCurrentPage(1);
    setIsReset(!isReset);
  };

  const renderActionButton = (row: { [key: string]: any }) => {
    return (
      <div className='d-flex'>
        <button 
          className='edit-btn2 ms-2' 
          onClick={() => handleEditClick(row)}
          title="Edit Template"
        >
          Edit
        </button>
        {/* <button 
          className='duplicate-btn ms-2' 
          onClick={() => handleDuplicateClick(row)}
          title="Duplicate Template"
        >
          Duplicate
        </button>
        <button 
          className='delete-btn ms-2' 
          onClick={() => handleDeleteClick(row)}
          title="Delete Template"
        >
          Delete
        </button> */}
      </div>
    );
  };

  return (
    <div className="invoice-template-management fade-in">
      <div className="row mb-4">
        <div className="col-12 col-md-8 col-lg-8 d-flex">
          <p className="breadcrumb pe-2">Ledger Board</p>
          <BsChevronCompactRight/>
          <p className="breadcrumb ps-2">Invoice Template Management</p>
        </div>

        <div className="col-12 col-md-4 col-lg-4 d-flex justify-content-end">
          <button 
            type="button" 
            className="create-checklist-btn" 
            onClick={handleCreateTemplate}
          >
            <span className='pe-2'><img src={templateBtn} alt="Template" /></span>
            Create Template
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
                placeholder="Search by template name" 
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
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <div className="d-flex">
              <button onClick={searchUsingFilters} type="button" className="apply-btn me-2">
                <span className='pe-2'><img src={applybtn} alt="Apply" /></span>
                Apply
              </button>
              <span onClick={resetFilters} style={{cursor:'pointer'}}>
                <img width={35} className="img-fluid" src={resetbtn} alt="Reset"/>
              </span>
            </div>
          </div>    
        </div>
      </div>

      {error && (
        <div className="error-alert mt-3">
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="content-wrapper mt-3">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            <Table
              headers={headers}
              data={templateData}
              keys={keys}
              isActionButton={true}
              renderButton={renderActionButton}
            />

            {dataCount > itemsPerPage && (
              <Pagination
                currentPage={currentPage}
                count={dataCount}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <NotificationModal
        show={deleteShow}
        toggleModal={() => setDeleteModalShow(false)}
        title="Delete Template"
      >
        <p className='delete-confirmation'>
          Are you sure you want to delete the template "{selectedTemplate?.name}"? This action cannot be undone.
        </p>
        <div className='d-flex justify-content-center'>
          <button onClick={confirmDelete} className="delete-btn-confirm me-3 mt-3">Yes, Delete</button>
          <button onClick={() => setDeleteModalShow(false)} className="no-btn-confirm me-3 mt-3">Cancel</button>
        </div>
      </NotificationModal>

      {/* Duplicate Template Modal */}
      <NotificationModal
        show={duplicateShow}
        toggleModal={() => setDuplicateModalShow(false)}
        title="Duplicate Template"
      >
        <div className="duplicate-form">
          <div className="mb-3">
            <label className="form-label">Template Name <span style={{color: 'red'}}>*</span></label>
            <input 
              value={duplicateName} 
              onChange={(e) => setDuplicateName(e.target.value)} 
              className="form-control" 
              placeholder="Enter new template name" 
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea 
              value={duplicateDescription} 
              onChange={(e) => setDuplicateDescription(e.target.value)} 
              className="form-control" 
              placeholder="Enter template description" 
              rows={3}
            />
          </div>
        </div>
        <div className='d-flex justify-content-center'>
          <button onClick={confirmDuplicate} className="duplicate-btn-confirm me-3 mt-3">Create Duplicate</button>
          <button onClick={() => setDuplicateModalShow(false)} className="no-btn-confirm me-3 mt-3">Cancel</button>
        </div>
      </NotificationModal>
    </div>
  );
};

export default InvoiceTemplateManagement; 