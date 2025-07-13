import React, { useState, useEffect } from 'react';
import { Vendor, CreateVendorPayload, UpdateVendorPayload } from '../../services/VendorManagement.service';
import VendorTemplateManagementService, { VendorTemplate } from '../../services/VendorTemplateManagement.service';
import './VendorForm.scss';
import toast from 'react-hot-toast';

interface VendorFormProps {
  vendor?: Vendor;
  onSubmit: (data: CreateVendorPayload | UpdateVendorPayload) => void;
  onCancel: () => void;
  properties: Array<{ id: number; name: string }>;
}

const VendorForm: React.FC<VendorFormProps> = ({
  vendor,
  onSubmit,
  onCancel,
  properties,
}) => {
  const [formData, setFormData] = useState<CreateVendorPayload | UpdateVendorPayload>({
    ...(vendor ? {
      property: vendor.property,
      name: vendor.name,
      company_name: vendor.company_name,
      contact_person: vendor.contact_person || '',
      email: vendor.email,
      phone: vendor.phone,
      address: vendor.address || '',
      status: vendor.status,
      vendor_template: vendor.vendor_template,
      custom_fields: vendor.custom_fields || {},
    } : {
      property: properties[0]?.id || 0,
      name: '',
      company_name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
      status: 'active',
      vendor_template: undefined,
      custom_fields: {},
    }),
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [templates, setTemplates] = useState<VendorTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<VendorTemplate | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  useEffect(() => {
    if (formData.vendor_template) {
      fetchTemplateDetails(formData.vendor_template);
    }
  }, [formData.vendor_template]);

  const fetchTemplates = async () => {
    try {
      const response = await VendorTemplateManagementService.getVendorTemplates();
      if (response.status === 100) {
        setTemplates(response.data);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchTemplateDetails = async (templateId: number) => {
    try {
      const response = await VendorTemplateManagementService.getVendorTemplateById(templateId);
      if (response.status === 100) {
        setSelectedTemplate(response.data);
      }
    } catch (error) {
      console.error('Error fetching template details:', error);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name) {
      newErrors.name = 'Vendor name is required';
    }
    if (!formData.company_name) {
      newErrors.company_name = 'Company name is required';
    }
    if (!formData.contact_person) {
      newErrors.contact_person = 'Contact person is required';
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.phone) {
      newErrors.phone = 'Phone is required';
    }

    // Validate required custom fields
    if (selectedTemplate?.custom_attributes) {
      selectedTemplate.custom_attributes.forEach((attr) => {
        if (attr.is_required && attr.is_active && !formData.custom_fields?.[attr.name]) {
          newErrors[`custom_${attr.name}`] = `${attr.name} is required`;
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleCustomFieldChange = (fieldName: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: {
        ...prev.custom_fields,
        [fieldName]: value,
      },
    }));

    // Clear error for this field
    const errorKey = `custom_${fieldName}`;
    if (errors[errorKey]) {
      setErrors(prev => ({
        ...prev,
        [errorKey]: '',
      }));
    }
  };

  const handleTemplateChange = (templateId: number) => {
    setFormData(prev => ({
      ...prev,
      vendor_template: templateId,
      custom_fields: {}, // Reset custom fields when template changes
    }));
  };

  const renderCustomField = (attribute: any) => {
    if (!attribute.is_active) return null;

    const value = formData.custom_fields?.[attribute.name] || '';
    const errorKey = `custom_${attribute.name}`;

    switch (attribute.field_type) {
      case 'text':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <label className="form-label">
              {attribute.name}
              {attribute.is_required && <span className="text-danger">*</span>}
            </label>
            <input
              type="text"
              className={`form-control ${errors[errorKey] ? 'is-invalid' : ''}`}
              value={value}
              onChange={(e) => handleCustomFieldChange(attribute.name, e.target.value)}
              placeholder={attribute.placeholder}
            />
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="invalid-feedback">{errors[errorKey]}</div>}
          </div>
        );

      case 'textarea':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <label className="form-label">
              {attribute.name}
              {attribute.is_required && <span className="text-danger">*</span>}
            </label>
            <textarea
              className={`form-control ${errors[errorKey] ? 'is-invalid' : ''}`}
              value={value}
              onChange={(e) => handleCustomFieldChange(attribute.name, e.target.value)}
              placeholder={attribute.placeholder}
              rows={3}
            />
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="invalid-feedback">{errors[errorKey]}</div>}
          </div>
        );

      case 'select':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <label className="form-label">
              {attribute.name}
              {attribute.is_required && <span className="text-danger">*</span>}
            </label>
            <select
              className={`form-control ${errors[errorKey] ? 'is-invalid' : ''}`}
              value={value}
              onChange={(e) => handleCustomFieldChange(attribute.name, e.target.value)}
            >
              <option value="">Select {attribute.name}</option>
              {attribute.options?.map((option: any) => (
                <option key={option.id} value={option.value}>
                  {option.name}
                </option>
              ))}
            </select>
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="invalid-feedback">{errors[errorKey]}</div>}
          </div>
        );

      case 'radio':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <label className="form-label">
              {attribute.name}
              {attribute.is_required && <span className="text-danger">*</span>}
            </label>
            <div className="mt-2">
              {attribute.options?.map((option: any) => (
                <div key={option.id} className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name={attribute.name}
                    id={`${attribute.name}_${option.id}`}
                    value={option.value}
                    checked={value === option.value}
                    onChange={(e) => handleCustomFieldChange(attribute.name, e.target.value)}
                  />
                  <label className="form-check-label" htmlFor={`${attribute.name}_${option.id}`}>
                    {option.name}
                  </label>
                </div>
              ))}
            </div>
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="text-danger">{errors[errorKey]}</div>}
          </div>
        );

      case 'boolean':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id={attribute.name}
                checked={value === true || value === 'true'}
                onChange={(e) => handleCustomFieldChange(attribute.name, e.target.checked)}
              />
              <label className="form-check-label" htmlFor={attribute.name}>
                {attribute.name}
                {attribute.is_required && <span className="text-danger">*</span>}
              </label>
            </div>
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="text-danger">{errors[errorKey]}</div>}
          </div>
        );

      case 'decimal':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <label className="form-label">
              {attribute.name}
              {attribute.is_required && <span className="text-danger">*</span>}
            </label>
            <input
              type="number"
              step="0.01"
              className={`form-control ${errors[errorKey] ? 'is-invalid' : ''}`}
              value={value}
              onChange={(e) => handleCustomFieldChange(attribute.name, e.target.value)}
              placeholder={attribute.placeholder}
            />
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="invalid-feedback">{errors[errorKey]}</div>}
          </div>
        );

      case 'date':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <label className="form-label">
              {attribute.name}
              {attribute.is_required && <span className="text-danger">*</span>}
            </label>
            <input
              type="date"
              className={`form-control ${errors[errorKey] ? 'is-invalid' : ''}`}
              value={value}
              onChange={(e) => handleCustomFieldChange(attribute.name, e.target.value)}
            />
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="invalid-feedback">{errors[errorKey]}</div>}
          </div>
        );

      case 'url':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <label className="form-label">
              {attribute.name}
              {attribute.is_required && <span className="text-danger">*</span>}
            </label>
            <input
              type="url"
              className={`form-control ${errors[errorKey] ? 'is-invalid' : ''}`}
              value={value}
              onChange={(e) => handleCustomFieldChange(attribute.name, e.target.value)}
              placeholder={attribute.placeholder}
            />
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="invalid-feedback">{errors[errorKey]}</div>}
          </div>
        );

      case 'phone':
        return (
          <div className="form-group mb-3" key={attribute.id}>
            <label className="form-label">
              {attribute.name}
              {attribute.is_required && <span className="text-danger">*</span>}
            </label>
            <input
              type="tel"
              className={`form-control ${errors[errorKey] ? 'is-invalid' : ''}`}
              value={value}
              onChange={(e) => handleCustomFieldChange(attribute.name, e.target.value)}
              placeholder={attribute.placeholder}
            />
            {attribute.help_text && <small className="form-text text-muted">{attribute.help_text}</small>}
            {errors[errorKey] && <div className="invalid-feedback">{errors[errorKey]}</div>}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="vendor-form">
      <form onSubmit={handleSubmit}>
        <div className="row">
          {/* Template Selection */}
          <div className="col-md-6 mb-3">
            <label className="form-label">Template</label>
            <select
              className="form-control"
              value={formData.vendor_template || ''}
              onChange={(e) => handleTemplateChange(Number(e.target.value))}
            >
              <option value="">Select Template</option>
              {templates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>

          {/* Property Selection (only for create) */}
          {!vendor && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Property <span className="text-danger">*</span></label>
              <select
                className={`form-control ${errors.property ? 'is-invalid' : ''}`}
                value={formData.property || ''}
                onChange={(e) => handleInputChange('property', Number(e.target.value))}
              >
                <option value="">Select Property</option>
                {properties.map(property => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
              {errors.property && <div className="invalid-feedback">{errors.property}</div>}
            </div>
          )}

          {/* Default Fields - only show if template allows */}
          {(!selectedTemplate || selectedTemplate.name_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Vendor Name <span className="text-danger">*</span></label>
              <input
                type="text"
                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter vendor name"
              />
              {errors.name && <div className="invalid-feedback">{errors.name}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.company_name_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Company Name <span className="text-danger">*</span></label>
              <input
                type="text"
                className={`form-control ${errors.company_name ? 'is-invalid' : ''}`}
                value={formData.company_name}
                onChange={(e) => handleInputChange('company_name', e.target.value)}
                placeholder="Enter company name"
              />
              {errors.company_name && <div className="invalid-feedback">{errors.company_name}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.contact_person_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Contact Person <span className="text-danger">*</span></label>
              <input
                type="text"
                className={`form-control ${errors.contact_person ? 'is-invalid' : ''}`}
                value={formData.contact_person}
                onChange={(e) => handleInputChange('contact_person', e.target.value)}
                placeholder="Enter contact person"
              />
              {errors.contact_person && <div className="invalid-feedback">{errors.contact_person}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.email_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Email <span className="text-danger">*</span></label>
              <input
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter email"
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.phone_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Phone <span className="text-danger">*</span></label>
              <input
                type="tel"
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Enter phone number"
              />
              {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.address_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Address</label>
              <textarea
                className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Enter address"
                rows={3}
              />
              {errors.address && <div className="invalid-feedback">{errors.address}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.status_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Status <span className="text-danger">*</span></label>
              <select
                className={`form-control ${errors.status ? 'is-invalid' : ''}`}
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              {errors.status && <div className="invalid-feedback">{errors.status}</div>}
            </div>
          )}

          {/* Custom Fields */}
          {selectedTemplate?.custom_attributes && (
            <div className="col-12">
              <hr />
              <h5 className="mb-3">Additional Information</h5>
              <div className="row">
                {selectedTemplate.custom_attributes.map((attribute) => (
                  <div className="col-md-6" key={attribute.id}>
                    {renderCustomField(attribute)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="form-actions d-flex justify-content-end mt-4">
          <button type="button" className="btn btn-secondary me-2" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : vendor ? 'Update Vendor' : 'Create Vendor'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VendorForm; 