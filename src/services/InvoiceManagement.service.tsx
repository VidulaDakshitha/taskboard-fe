import { authorizedapiCall } from '../utils/api_util.service';

export interface Invoice {
  id: number;
  invoice_number: string;
  description?: string;
  amount: string;
  currency: string;
  invoice_date: string;
  due_date: string;
  paid_date?: string;
  status: 'open' | 'paid' | 'overdue' | 'cancelled';
  payment_method?: string;
  payment_reference?: string;
  notes?: string;
  vendor: number;
  vendor_name: string;
  property: number;
  property_name: string;
  invoice_template?: number;
  invoice_template_name?: string;
  custom_fields?: Record<string, any>;
  days_overdue: number;
  is_overdue: boolean;
  created_on?: string;
  updated_on?: string;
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
  status: 'open' | 'paid' | 'overdue' | 'cancelled';
  payment_method?: string;
  notes?: string;
  vendor: number;
  property: number;
  invoice_template?: number;
  custom_fields?: Record<string, any>;
}

export interface UpdateInvoiceStatusPayload {
  status: 'open' | 'paid' | 'overdue' | 'cancelled';
  paid_date?: string;
  payment_method?: string;
  payment_reference?: string;
  notes?: string;
}

class InvoiceManagementService {
  private baseUrl = '/ledger/invoices/';

  async getInvoices(params: {
    property_id?: number;
    status?: string;
    vendor_id?: number;
    page?: number;
    limit?: number;
  }): Promise<InvoiceResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params.property_id) queryParams.append('property_id', params.property_id.toString());
      if (params.status) queryParams.append('status', params.status);
      if (params.vendor_id) queryParams.append('vendor_id', params.vendor_id.toString());
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());

      const response = await authorizedapiCall(`${this.baseUrl}?${queryParams.toString()}`);
      return response;
    } catch (error) {
      console.error('Error fetching invoices:', error);
      throw error;
    }
  }

  async getInvoiceById(id: number): Promise<Invoice> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}${id}/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching invoice:', error);
      throw error;
    }
  }

  async createInvoice(payload: CreateInvoicePayload): Promise<Invoice> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}`, 'POST', payload);
      return response.data;
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  }

  async updateInvoiceStatus(
    id: number,
    payload: UpdateInvoiceStatusPayload
  ): Promise<Invoice> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}${id}/status/`, 'PUT', payload);
      return response.data;
    } catch (error) {
      console.error('Error updating invoice status:', error);
      throw error;
    }
  }

  async getOverdueInvoices(params: {
    property_id?: number;
    days_overdue?: number;
  }): Promise<InvoiceResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params.property_id) queryParams.append('property_id', params.property_id.toString());
      if (params.days_overdue) queryParams.append('days_overdue', params.days_overdue.toString());
      queryParams.append('status', 'overdue');

      const response = await authorizedapiCall(`${this.baseUrl}?${queryParams.toString()}`);
      return response;
    } catch (error) {
      console.error('Error fetching overdue invoices:', error);
      throw error;
    }
  }
}

export default new InvoiceManagementService(); 