import { authorizedapiCall } from '../utils/api_util.service';

export interface Invoice {
  id: number;
  invoice_number: string;
  description?: string;
  amount: string;
  currency: string;
  invoice_date: string;
  due_date: string;
  status: 'open' | 'paid' | 'overdue' | 'cancelled';
  vendor_name: string;
  property_name: string;
  days_overdue: number;
  created_on?: string;
  notes?: string;
}

export interface InvoiceResponse {
  status: number;
  message: string;
  data: Invoice[];
  count: number;
}

export interface CreateInvoicePayload {
  invoice_number: string;
  description: string;
  amount: string;
  currency: string;
  invoice_date: string;
  due_date: string;
  vendor_id: number;
  property_id: number;
  notes?: string;
}

export interface UpdateInvoiceStatusPayload {
  status: 'open' | 'paid' | 'overdue' | 'cancelled';
}

class InvoiceManagementService {
  private baseUrl = 'ledger/invoices/';

  async getInvoices(params: {
    property_id: number;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<InvoiceResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });
    return await authorizedapiCall(`${this.baseUrl}?${queryParams.toString()}`);
  }

  async getInvoiceById(id: number): Promise<Invoice> {
    const response = await authorizedapiCall(`${this.baseUrl}${id}/`);
    return response.data;
  }

  async createInvoice(payload: CreateInvoicePayload): Promise<Invoice> {
    const response = await authorizedapiCall(this.baseUrl, 'POST', payload);
    return response.data;
  }

  async updateInvoiceStatus(
    id: number,
    payload: UpdateInvoiceStatusPayload
  ): Promise<Invoice> {
    const response = await authorizedapiCall(`${this.baseUrl}/${id}/status/`, 'PUT', payload);
    return response.data;
  }

  async getOverdueInvoices(params: {
    property_id: number;
    days_overdue?: number;
  }): Promise<InvoiceResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });
    return await authorizedapiCall(`${this.baseUrl}/overdue/?${queryParams.toString()}`);
  }
}

export default new InvoiceManagementService(); 