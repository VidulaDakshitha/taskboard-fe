import React, { useState } from 'react';
import { Invoice, CreateInvoicePayload } from '../../services/InvoiceManagement.service';
import './InvoiceForm.scss';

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
    property_id: invoice?.property_name ? getPropertyIdByName(invoice.property_name) : properties[0]?.id || 0,
    vendor_id: invoice?.vendor_name ? getVendorIdByName(invoice.vendor_name) : vendors[0]?.id || 0,
    invoice_number: invoice?.invoice_number || '',
    description: invoice?.description || '',
    amount: invoice?.amount || '',
    currency: invoice?.currency || 'USD',
    invoice_date: invoice?.invoice_date || new Date().toISOString().split('T')[0],
    due_date: invoice?.due_date || new Date().toISOString().split('T')[0],
    notes: invoice?.notes || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.invoice_number) {
      newErrors.invoice_number = 'Invoice number is required';
    }
    if (!formData.description) {
      newErrors.description = 'Description is required';
    }
    if (!formData.amount || isNaN(parseFloat(formData.amount))) {
      newErrors.amount = 'Valid amount is required';
    }
    if (!formData.invoice_date) {
      newErrors.invoice_date = 'Invoice date is required';
    }
    if (!formData.due_date) {
      newErrors.due_date = 'Due date is required';
    }
    if (new Date(formData.due_date) < new Date(formData.invoice_date)) {
      newErrors.due_date = 'Due date cannot be before invoice date';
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

  return (
    <div className="invoice-form">
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label>Property</label>
            <select
              value={formData.property_id}
              onChange={(e) =>
                setFormData({ ...formData, property_id: Number(e.target.value) })
              }
              className={errors.property_id ? 'error' : ''}
            >
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
            {errors.property_id && <span className="error-message">{errors.property_id}</span>}
          </div>

          <div className="form-group">
            <label>Vendor</label>
            <select
              value={formData.vendor_id}
              onChange={(e) =>
                setFormData({ ...formData, vendor_id: Number(e.target.value) })
              }
              className={errors.vendor_id ? 'error' : ''}
            >
              {vendors.map((vendor) => (
                <option key={vendor.id} value={vendor.id}>
                  {vendor.name}
                </option>
              ))}
            </select>
            {errors.vendor_id && <span className="error-message">{errors.vendor_id}</span>}
          </div>

          <div className="form-group">
            <label>Invoice Number</label>
            <input
              type="text"
              value={formData.invoice_number}
              onChange={(e) =>
                setFormData({ ...formData, invoice_number: e.target.value })
              }
              className={errors.invoice_number ? 'error' : ''}
            />
            {errors.invoice_number && <span className="error-message">{errors.invoice_number}</span>}
          </div>

          <div className="form-group">
            <label>Amount</label>
            <div className="amount-input">
              <span className="currency">{formData.currency}</span>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                className={errors.amount ? 'error' : ''}
              />
            </div>
            {errors.amount && <span className="error-message">{errors.amount}</span>}
          </div>

          <div className="form-group full-width">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={2}
              className={errors.description ? 'error' : ''}
            />
            {errors.description && <span className="error-message">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label>Invoice Date</label>
            <input
              type="date"
              value={formData.invoice_date}
              onChange={(e) =>
                setFormData({ ...formData, invoice_date: e.target.value })
              }
              className={errors.invoice_date ? 'error' : ''}
            />
            {errors.invoice_date && <span className="error-message">{errors.invoice_date}</span>}
          </div>

          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) =>
                setFormData({ ...formData, due_date: e.target.value })
              }
              className={errors.due_date ? 'error' : ''}
            />
            {errors.due_date && <span className="error-message">{errors.due_date}</span>}
          </div>

          <div className="form-group full-width">
            <label>Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={3}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="cancel-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="submit-btn">
            {invoice ? 'Update Invoice' : 'Create Invoice'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InvoiceForm; 