import React, { useState, useEffect } from 'react';
import { Invoice, CreateInvoicePayload } from '../../services/InvoiceManagement.service';
import InvoiceTemplateManagementService, { InvoiceTemplate } from '../../services/InvoiceTemplateManagement.service';
import './InvoiceForm.scss';
import toast from 'react-hot-toast';

interface InvoiceFormProps {
  invoice?: Invoice;
  onSubmit: (data: CreateInvoicePayload) => void;
  onCancel: () => void;
  properties: Array<{ id: number; name: string }>;
  vendors: Array<{ id: number; name: string }>;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({
  invoice,
  onSubmit,
  onCancel,
  properties,
  vendors,
}) => {
  // Helper functions to find IDs from names
  const getPropertyIdByName = (propertyName: string) => {
    const property = properties.find(p => p.name === propertyName);
    return property?.id || properties[0]?.id || 0;
  };

  const getVendorIdByName = (vendorName: string) => {
    const vendor = vendors.find(v => v.name === vendorName);
    return vendor?.id || vendors[0]?.id || 0;
  };

  const [formData, setFormData] = useState<CreateInvoicePayload>({
    property: invoice?.property || (properties[0]?.id || 0),
    vendor: invoice?.vendor || (vendors[0]?.id || 0),
    invoice_number: invoice?.invoice_number || '',
    description: invoice?.description || '',
    amount: invoice?.amount || '',
    currency: invoice?.currency || 'USD',
    invoice_date: invoice?.invoice_date || new Date().toISOString().split('T')[0],
    due_date: invoice?.due_date || new Date().toISOString().split('T')[0],
    status: invoice?.status || 'open',
    payment_method: invoice?.payment_method || '',
    notes: invoice?.notes || '',
    invoice_template: invoice?.invoice_template,
    custom_fields: invoice?.custom_fields || {},
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [templates, setTemplates] = useState<InvoiceTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<InvoiceTemplate | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  useEffect(() => {
    if (formData.invoice_template) {
      fetchTemplateDetails(formData.invoice_template);
    }
  }, [formData.invoice_template]);

  const fetchTemplates = async () => {
    try {
      const response = await InvoiceTemplateManagementService.getInvoiceTemplates();
      if (response.status === 100) {
        setTemplates(response.data);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchTemplateDetails = async (templateId: number) => {
    try {
      const response = await InvoiceTemplateManagementService.getInvoiceTemplateById(templateId);
      if (response.status === 100) {
        setSelectedTemplate(response.data);
      }
    } catch (error) {
      console.error('Error fetching template details:', error);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.invoice_number) {
      newErrors.invoice_number = 'Invoice number is required';
    }
    if (!formData.description) {
      newErrors.description = 'Description is required';
    }
    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(Number(formData.amount))) {
      newErrors.amount = 'Amount must be a valid number';
    }
    if (!formData.invoice_date) {
      newErrors.invoice_date = 'Invoice date is required';
    }
    if (!formData.due_date) {
      newErrors.due_date = 'Due date is required';
    }
    if (!formData.vendor) {
      newErrors.vendor = 'Vendor is required';
    }
    if (!formData.property) {
      newErrors.property = 'Property is required';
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
      invoice_template: templateId,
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
    <div className="invoice-form">
      <form onSubmit={handleSubmit}>
        <div className="row">
          {/* Template Selection */}
          <div className="col-md-6 mb-3">
            <label className="form-label">Template</label>
            <select
              className="form-control"
              value={formData.invoice_template || ''}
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

          {/* Property Selection */}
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

          {/* Vendor Selection */}
          <div className="col-md-6 mb-3">
            <label className="form-label">Vendor <span className="text-danger">*</span></label>
            <select
              className={`form-control ${errors.vendor ? 'is-invalid' : ''}`}
              value={formData.vendor || ''}
              onChange={(e) => handleInputChange('vendor', Number(e.target.value))}
            >
              <option value="">Select Vendor</option>
              {vendors.map(vendor => (
                <option key={vendor.id} value={vendor.id}>
                  {vendor.name}
                </option>
              ))}
            </select>
            {errors.vendor && <div className="invalid-feedback">{errors.vendor}</div>}
          </div>

          {/* Default Fields - only show if template allows */}
          {(!selectedTemplate || selectedTemplate.invoice_number_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Invoice Number <span className="text-danger">*</span></label>
              <input
                type="text"
                className={`form-control ${errors.invoice_number ? 'is-invalid' : ''}`}
                value={formData.invoice_number}
                onChange={(e) => handleInputChange('invoice_number', e.target.value)}
                placeholder="Enter invoice number"
              />
              {errors.invoice_number && <div className="invalid-feedback">{errors.invoice_number}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.description_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Description <span className="text-danger">*</span></label>
              <textarea
                className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Enter description"
                rows={3}
              />
              {errors.description && <div className="invalid-feedback">{errors.description}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.amount_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Amount <span className="text-danger">*</span></label>
              <input
                type="number"
                step="0.01"
                className={`form-control ${errors.amount ? 'is-invalid' : ''}`}
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                placeholder="Enter amount"
              />
              {errors.amount && <div className="invalid-feedback">{errors.amount}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.currency_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Currency <span className="text-danger">*</span></label>
              <select
                className={`form-control ${errors.currency ? 'is-invalid' : ''}`}
                value={formData.currency}
                onChange={(e) => handleInputChange('currency', e.target.value)}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
              {errors.currency && <div className="invalid-feedback">{errors.currency}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.invoice_date_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Invoice Date <span className="text-danger">*</span></label>
              <input
                type="date"
                className={`form-control ${errors.invoice_date ? 'is-invalid' : ''}`}
                value={formData.invoice_date}
                onChange={(e) => handleInputChange('invoice_date', e.target.value)}
              />
              {errors.invoice_date && <div className="invalid-feedback">{errors.invoice_date}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.due_date_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Due Date <span className="text-danger">*</span></label>
              <input
                type="date"
                className={`form-control ${errors.due_date ? 'is-invalid' : ''}`}
                value={formData.due_date}
                onChange={(e) => handleInputChange('due_date', e.target.value)}
              />
              {errors.due_date && <div className="invalid-feedback">{errors.due_date}</div>}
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
                <option value="open">Open</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {errors.status && <div className="invalid-feedback">{errors.status}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.payment_method_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Payment Method</label>
              <input
                type="text"
                className={`form-control ${errors.payment_method ? 'is-invalid' : ''}`}
                value={formData.payment_method}
                onChange={(e) => handleInputChange('payment_method', e.target.value)}
                placeholder="Enter payment method"
              />
              {errors.payment_method && <div className="invalid-feedback">{errors.payment_method}</div>}
            </div>
          )}

          {(!selectedTemplate || selectedTemplate.notes_is_active) && (
            <div className="col-md-6 mb-3">
              <label className="form-label">Notes</label>
              <textarea
                className={`form-control ${errors.notes ? 'is-invalid' : ''}`}
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Enter additional notes"
                rows={3}
              />
              {errors.notes && <div className="invalid-feedback">{errors.notes}</div>}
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
            {loading ? 'Saving...' : invoice ? 'Update Invoice' : 'Create Invoice'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InvoiceForm; 