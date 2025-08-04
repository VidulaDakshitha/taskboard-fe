import React from 'react';
import { Vendor } from '../../services/VendorManagement.service';
import { Table } from '../Table/Table';
import './VendorList.scss';

interface VendorListProps {
  vendors: Vendor[];
  onView: (vendor: Vendor) => void;
  onEdit: (vendor: Vendor) => void;
}

export const VendorList: React.FC<VendorListProps> = ({ vendors, onView, onEdit }) => {
  // Table expects string arrays for headers and keys
  const headers = [
    'Property',
    'Vendor Name',
    'Company',
    'Status',
    'Invoices Count',
    'Total Outstanding',
    'Actions'
  ];
  const keys = [
    'property',
    'name',
    'company_name',
    'status',
    'invoices_count',
    'total_outstanding',
    'actions'
  ];

  const formatData = (vendors: Vendor[]) => {
    return vendors.map(vendor => ({
      id: vendor.id,
      property: (
        <span 
          className="clickable-property"
          onClick={() => onView(vendor)}
        >
          {vendor.property_name}
        </span>
      ),
      name: vendor.name,
      company_name: vendor.company_name,
      contact_person: vendor.contact_person || 'N/A',
      email: vendor.email,
      phone: vendor.phone,
      status: vendor.status,
      invoices_count: vendor.recent_invoices?.length || 0,
      total_outstanding: `$${(vendor.financial_summary?.total_outstanding || 0).toFixed(2)}`,
      actions: (
        <div className="d-flex gap-2">
          <button
            className="view-btn"
            onClick={() => onEdit(vendor)}
          >
            Edit
          </button>
        </div>
      )
    }));
  };

  return (
    <div className="vendor-list">
      <Table
        headers={headers}
        data={formatData(vendors)}
        keys={keys}
        isActionButton={false}
      />
    </div>
  );
}; 