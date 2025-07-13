import React, { useState, useEffect } from 'react';
import { BsChevronCompactRight } from 'react-icons/bs';
import { useNavigate, useParams } from 'react-router-dom';
import './ViewVendorTemplate.scss';
import templateBtn from '../../../../assets/template-btn.png';
import VendorTemplateManagementService from '../../../../services/VendorTemplateManagement.service';
import toast from 'react-hot-toast';

const ViewVendorTemplate: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [templateData, setTemplateData] = useState<any>(null);

  useEffect(() => {
    if (id) {
      fetchTemplateData();
    }
  }, [id]);

  const fetchTemplateData = async () => {
    try {
      setLoading(true);
      const response = await VendorTemplateManagementService.getVendorTemplateById(Number(id));
      
      if (response.status === 100) {
        setTemplateData(response.data);
      } else {
        toast.error('Failed to fetch template data');
        navigate('/vendor-template-management');
      }
    } catch (error) {
      console.error('Error fetching template:', error);
      toast.error('Failed to fetch template data');
      navigate('/vendor-template-management');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/vendor-template/edit/${id}`);
  };

  const handlePrint = () => {
    window.print();
  };

  const getFieldTypeDisplay = (fieldType: string) => {
    const typeMap: { [key: string]: string } = {
      text: 'Short Text',
      textarea: 'Long Text',
      select: 'Dropdown',
      radio: 'Radio Button',
      boolean: 'Yes/No',
      decimal: 'Decimal',
      url: 'URL',
      date: 'Date',
      phone: 'Phone'
    };
    return typeMap[fieldType] || fieldType;
  };

  if (loading) {
    return (
      <div className="main-content fade-in">
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (!templateData) {
    return (
      <div className="main-content fade-in">
        <div className="error-message">Template not found</div>
      </div>
    );
  }

  return (
    <div className='main-content fade-in'>
      <div className="d-flex justify-content-between">
        <div className="d-flex">
          <p className="breadcrumb pe-2">Ledger Board</p>
          <BsChevronCompactRight />
          <p 
            className="breadcrumb ps-2 pe-2"
            onClick={() => navigate('/vendor-template-management')}
            style={{ cursor: 'pointer' }}
          >
            Vendor Template Management
          </p>
          <BsChevronCompactRight />
          <p className="breadcrumb ps-2">View Template</p>
        </div>
      </div>

      <div className='d-flex justify-content-end'>
        {/* <button 
          type="button" 
          className="template-view-btn me-2" 
          onClick={handleEdit}
        > 
          Edit
        </button> */}
        {/* <button 
          type="button" 
          className="template-view-btn" 
          onClick={handlePrint}
        > 
          Print
        </button> */}
      </div>

      {/* Template Header */}
      <div className='template-header-bg mt-4 ps-3'>
        <button className='template-header-btn'>
          <img src={templateBtn} alt="Template" className="me-2" />
          {templateData.name}
        </button>
      </div>

      {/* Template Details */}
      <div className="template-details mt-4">
        <div className="row">
          <div className="col-md-6">
            <div className="detail-item">
              <span className="detail-label">Description:</span>
              <span className="detail-value">{templateData.description}</span>
            </div>
          </div>
          <div className="col-md-6">
            <div className="detail-item">
              <span className="detail-label">Status:</span>
              <span className={`detail-value status-${templateData.is_active ? 'active' : 'inactive'}`}>
                {templateData.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
        <div className="row mt-2">
          <div className="col-md-6">
            <div className="detail-item">
              <span className="detail-label">Created On:</span>
              <span className="detail-value">
                {templateData.created_on ? new Date(templateData.created_on).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
          <div className="col-md-6">
            <div className="detail-item">
              <span className="detail-label">Updated On:</span>
              <span className="detail-value">
                {templateData.updated_on ? new Date(templateData.updated_on).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Default Fields Section */}
      <div className="fields-section mt-4">
        <h5 className="section-title">Default Fields</h5>
        <div className="default-fields">
          <div className="field-row">
            <div className="field-info">
              <span className="field-name">Name</span>
              <span className="field-type">Short Text</span>
              <span className="field-description">Vendor name</span>
            </div>
            <div className={`field-status ${templateData.name_is_active ? 'active' : 'inactive'}`}>
              {templateData.name_is_active ? 'Active' : 'Inactive'}
            </div>
          </div>

          <div className="field-row">
            <div className="field-info">
              <span className="field-name">Company Name</span>
              <span className="field-type">Short Text</span>
              <span className="field-description">Company name</span>
            </div>
            <div className={`field-status ${templateData.company_name_is_active ? 'active' : 'inactive'}`}>
              {templateData.company_name_is_active ? 'Active' : 'Inactive'}
            </div>
          </div>

          <div className="field-row">
            <div className="field-info">
              <span className="field-name">Contact Person</span>
              <span className="field-type">Short Text</span>
              <span className="field-description">Contact person name</span>
            </div>
            <div className={`field-status ${templateData.contact_person_is_active ? 'active' : 'inactive'}`}>
              {templateData.contact_person_is_active ? 'Active' : 'Inactive'}
            </div>
          </div>

          <div className="field-row">
            <div className="field-info">
              <span className="field-name">Email</span>
              <span className="field-type">Email</span>
              <span className="field-description">Email address</span>
            </div>
            <div className={`field-status ${templateData.email_is_active ? 'active' : 'inactive'}`}>
              {templateData.email_is_active ? 'Active' : 'Inactive'}
            </div>
          </div>

          <div className="field-row">
            <div className="field-info">
              <span className="field-name">Phone</span>
              <span className="field-type">Phone</span>
              <span className="field-description">Phone number</span>
            </div>
            <div className={`field-status ${templateData.phone_is_active ? 'active' : 'inactive'}`}>
              {templateData.phone_is_active ? 'Active' : 'Inactive'}
            </div>
          </div>

          <div className="field-row">
            <div className="field-info">
              <span className="field-name">Address</span>
              <span className="field-type">Long Text</span>
              <span className="field-description">Address</span>
            </div>
            <div className={`field-status ${templateData.address_is_active ? 'active' : 'inactive'}`}>
              {templateData.address_is_active ? 'Active' : 'Inactive'}
            </div>
          </div>

          <div className="field-row">
            <div className="field-info">
              <span className="field-name">Status</span>
              <span className="field-type">Dropdown</span>
              <span className="field-description">Active / Inactive</span>
            </div>
            <div className={`field-status ${templateData.status_is_active ? 'active' : 'inactive'}`}>
              {templateData.status_is_active ? 'Active' : 'Inactive'}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Attributes Section */}
      {templateData.custom_attributes && templateData.custom_attributes.length > 0 && (
        <div className="fields-section mt-4">
          <h5 className="section-title">Custom Attributes</h5>
          <div className="custom-fields">
            {templateData.custom_attributes.map((attribute: any, index: number) => (
              <div key={attribute.id || index} className="field-row">
                <div className="field-info">
                  <span className="field-name">{attribute.name}</span>
                  <span className="field-type">{getFieldTypeDisplay(attribute.field_type)}</span>
                  <span className="field-description">{attribute.help_text || attribute.placeholder || 'Custom field'}</span>
                </div>
                <div className="field-details">
                  <span className={`field-required ${attribute.is_required ? 'required' : 'optional'}`}>
                    {attribute.is_required ? 'Required' : 'Optional'}
                  </span>
                  <span className={`field-status ${attribute.is_active ? 'active' : 'inactive'}`}>
                    {attribute.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                {(attribute.field_type === 'select' || attribute.field_type === 'radio') && attribute.options && (
                  <div className="field-options mt-2">
                    <span className="options-label">Options:</span>
                    <div className="options-list">
                      {attribute.options.map((option: any, optIndex: number) => (
                        <span key={option.id || optIndex} className="option-item">
                          {option.name} ({option.value})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-buttons mt-4 d-flex justify-content-end">
        <button 
          className="btn-secondary me-3" 
          onClick={() => navigate('/vendor-template-management')}
        >
          Back to List
        </button>
        {/* <button 
          className="btn-primary" 
          onClick={handleEdit}
        >
          Edit Template
        </button> */}
      </div>
    </div>
  );
};

export default ViewVendorTemplate; 