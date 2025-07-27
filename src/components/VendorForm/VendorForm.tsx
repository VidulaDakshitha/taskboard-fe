import React, { useState } from 'react';
import { Vendor, CreateVendorPayload, UpdateVendorPayload } from '../../services/VendorManagement.service';
import './VendorForm.scss';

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
    } : {
      property: properties[0]?.id || 0,
      name: '',
      company_name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
      status: 'active',
    }),
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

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
      newErrors.email = 'Invalid email format';
    }
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    }
    if (!formData.address) {
      newErrors.address = 'Address is required';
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
    <div className="vendor-form">
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          {!vendor && (
            <div className="form-group">
              <label>Property</label>
              <select
                value={(formData as CreateVendorPayload).property}
                onChange={(e) =>
                  setFormData({ ...formData, property: Number(e.target.value) } as CreateVendorPayload)
                }
                className={errors.property ? 'error' : ''}
              >
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
              {errors.property && <span className="error-message">{errors.property}</span>}
            </div>
          )}

          <div className="form-group">
            <label>Vendor Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className={errors.name ? 'error' : ''}
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>Company Name</label>
            <input
              type="text"
              value={formData.company_name}
              onChange={(e) =>
                setFormData({ ...formData, company_name: e.target.value })
              }
              className={errors.company_name ? 'error' : ''}
            />
            {errors.company_name && <span className="error-message">{errors.company_name}</span>}
          </div>

          <div className="form-group">
            <label>Contact Person</label>
            <input
              type="text"
              value={formData.contact_person}
              onChange={(e) =>
                setFormData({ ...formData, contact_person: e.target.value })
              }
              className={errors.contact_person ? 'error' : ''}
            />
            {errors.contact_person && <span className="error-message">{errors.contact_person}</span>}
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className={errors.phone ? 'error' : ''}
            />
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>

          <div className="form-group full-width">
            <label>Address</label>
            <textarea
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              rows={3}
              className={errors.address ? 'error' : ''}
            />
            {errors.address && <span className="error-message">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })
              }
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="cancel-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="submit-btn">
            {vendor ? 'Update Vendor' : 'Create Vendor'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VendorForm; 