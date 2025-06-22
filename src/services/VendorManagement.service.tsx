import { authorizedapiCall } from '../utils/api_util.service';
import axios from 'axios';
// import { API_BASE_URL } from '../config';

export interface Vendor {
  id: number;
  name: string;
  company_name: string;
  contact_person?: string;
  email: string;
  phone: string;
  address?: string;
  status: 'active' | 'inactive';
  property_name: string;
  created_on?: string;
  updated_on?: string;
  invoices_count: number;
  total_outstanding: number;
  last_invoice_date?: string;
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
}

export interface UpdateVendorPayload {
  name: string;
  company_name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  status: 'active' | 'inactive';
}

class VendorManagementService {
  private baseUrl = 'ledger/vendors';

  async getVendors(params: {
    property_id: number;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<VendorResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });
    return await authorizedapiCall(`${this.baseUrl}/?${queryParams.toString()}`);
  }

  async getVendorById(id: number): Promise<Vendor> {
    const response = await authorizedapiCall(`${this.baseUrl}/${id}/`);
    return response.data;
  }

  async createVendor(payload: CreateVendorPayload): Promise<Vendor> {
    const response = await authorizedapiCall(this.baseUrl, 'POST', payload);
    return response.data;
  }

  async updateVendor(id: number, payload: UpdateVendorPayload): Promise<Vendor> {
    const response = await authorizedapiCall(`${this.baseUrl}/${id}/`, 'PUT', payload);
    return response.data;
  }
}

export default new VendorManagementService(); 