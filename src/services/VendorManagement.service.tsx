import { authorizedapiCall } from '../utils/api_util.service';
import axios from 'axios';
// import { API_BASE_URL } from '../config';

export interface VendorFinancialSummary {
  total_invoice_amount: number;
  total_paid: number;
  total_outstanding: number;
  total_overdue: number;
}

export interface VendorRecentInvoice {
  id: number;
  invoice_number: string;
  vendor_name: string;
  property_name: string;
  invoice_template_name: string;
  amount: string;
  currency: string;
  invoice_date: string;
  due_date: string;
  status: string;
  days_overdue: number;
}

export interface Vendor {
  id: number;
  name: string;
  company_name: string;
  contact_person?: string;
  email: string;
  phone: string;
  address?: string;
  status: 'active' | 'inactive';
  property: number;
  property_name: string;
  vendor_template?: number;
  vendor_template_name?: string;
  custom_fields?: Record<string, any>;
  is_active: boolean;
  created_on?: string;
  updated_on?: string;
  financial_summary?: VendorFinancialSummary;
  recent_invoices?: VendorRecentInvoice[];
}

export interface VendorResponse {
  status: number;
  message: string;
  data: Vendor[];
  count: number;
}

export interface CreateVendorPayload {
  property: number;
  name: string;
  company_name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  status: 'active' | 'inactive';
  vendor_template?: number;
  custom_fields?: Record<string, any>;
}

export interface UpdateVendorPayload {
  property: number;
  name: string;
  company_name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  status: 'active' | 'inactive';
  vendor_template?: number;
  custom_fields?: Record<string, any>;
}

class VendorManagementService {
  private baseURL = '/ledger/vendors';

  async getVendors(params: {
    property_id?: number;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<VendorResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params.property_id) queryParams.append('property_id', params.property_id.toString());
      if (params.status) queryParams.append('status', params.status);
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());

      const response = await authorizedapiCall(`${this.baseURL}/?${queryParams.toString()}`);
      return response;
    } catch (error) {
      console.error('Error fetching vendors:', error);
      throw error;
    }
  }

  async getVendorById(id: number): Promise<{ status: number; message: string; data: Vendor }> {
    try {
      const response = await authorizedapiCall(`${this.baseURL}/${id}/`);
      return response;
    } catch (error) {
      console.error('Error fetching vendor:', error);
      throw error;
    }
  }

  async createVendor(payload: CreateVendorPayload): Promise<Vendor> {
    try {
      const response = await authorizedapiCall(`${this.baseURL}/`, 'POST', payload);
      return response.data;
    } catch (error) {
      console.error('Error creating vendor:', error);
      throw error;
    }
  }

  async updateVendor(id: number, payload: UpdateVendorPayload): Promise<Vendor> {
    try {
      const response = await authorizedapiCall(`${this.baseURL}/${id}/`, 'PUT', payload);
      return response.data;
    } catch (error) {
      console.error('Error updating vendor:', error);
      throw error;
    }
  }
}

export default new VendorManagementService(); 