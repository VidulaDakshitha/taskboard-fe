import { authorizedapiCall } from "../utils/api_util.service";

export interface InvoiceTemplateAttribute {
  id?: number;
  name: string;
  field_type: string;
  is_required: boolean;
  is_active: boolean;
  placeholder: string;
  help_text: string;
  validation_regex?: string;
  sort_order: number;
  options?: InvoiceTemplateAttributeOption[];
}

export interface InvoiceTemplateAttributeOption {
  id?: number;
  name: string;
  value: string;
  is_active: boolean;
  sort_order: number;
}

export interface InvoiceTemplate {
  id?: number;
  name: string;
  description: string;
  is_active: boolean;
  invoice_number_is_active: boolean;
  description_is_active: boolean;
  amount_is_active: boolean;
  currency_is_active: boolean;
  invoice_date_is_active: boolean;
  due_date_is_active: boolean;
  paid_date_is_active: boolean;
  status_is_active: boolean;
  payment_method_is_active: boolean;
  payment_reference_is_active: boolean;
  notes_is_active: boolean;
  created_by_id?: number;
  created_on?: string;
  updated_by_id?: number;
  updated_on?: string;
  custom_attributes: InvoiceTemplateAttribute[];
}

export interface CreateInvoiceTemplatePayload {
  name: string;
  description: string;
  is_active: boolean;
  invoice_number_is_active: boolean;
  description_is_active: boolean;
  amount_is_active: boolean;
  currency_is_active: boolean;
  invoice_date_is_active: boolean;
  due_date_is_active: boolean;
  paid_date_is_active: boolean;
  status_is_active: boolean;
  payment_method_is_active: boolean;
  payment_reference_is_active: boolean;
  notes_is_active: boolean;
  attributes: InvoiceTemplateAttribute[];
}

export interface UpdateInvoiceTemplatePayload {
  name?: string;
  description?: string;
  is_active?: boolean;
  invoice_number_is_active?: boolean;
  description_is_active?: boolean;
  amount_is_active?: boolean;
  currency_is_active?: boolean;
  invoice_date_is_active?: boolean;
  due_date_is_active?: boolean;
  paid_date_is_active?: boolean;
  status_is_active?: boolean;
  payment_method_is_active?: boolean;
  payment_reference_is_active?: boolean;
  notes_is_active?: boolean;
  attributes?: InvoiceTemplateAttribute[];
}

export interface InvoiceTemplateListResponse {
  status: number;
  message: string;
  data: InvoiceTemplate[];
  count: number;
}

export interface InvoiceTemplateResponse {
  status: number;
  message: string;
  data: InvoiceTemplate;
  count: null;
}

export interface CreateInvoiceTemplateResponse {
  status: number;
  message: string;
  data: { template_id: number };
  count: null;
}

export interface InvoiceTemplateDeleteResponse {
  status: number;
  message: string;
}

export interface InvoiceTemplateNameVerificationResponse {
  status: number;
  message: string;
  data: {
    name_exists: boolean;
    template_id: number | null;
  };
  count: null;
}

export class InvoiceTemplateManagementService {
  private static baseUrl = '/ledger/invoice-templates';

  // Create a new invoice template
  static async createInvoiceTemplate(data: CreateInvoiceTemplatePayload): Promise<CreateInvoiceTemplateResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/`, 'POST', data);
      return response;
    } catch (error) {
      console.error('Error creating invoice template:', error);
      throw error;
    }
  }

  // Get all invoice templates with pagination and filtering
  static async getInvoiceTemplates(params?: { page?: number; limit?: number; search?: string }): Promise<InvoiceTemplateListResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);

      const url = `${this.baseUrl}/?${queryParams.toString()}`;
      const response = await authorizedapiCall(url);
      return response;
    } catch (error) {
      console.error('Error fetching invoice templates:', error);
      throw error;
    }
  }

  // Get a specific invoice template by ID
  static async getInvoiceTemplateById(id: number): Promise<InvoiceTemplateResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/${id}/`);
      return response;
    } catch (error) {
      console.error('Error fetching invoice template:', error);
      throw error;
    }
  }

  // Update an invoice template
  static async updateInvoiceTemplate(id: number, data: UpdateInvoiceTemplatePayload): Promise<InvoiceTemplateResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/${id}/`, 'PUT', data);
      return response;
    } catch (error) {
      console.error('Error updating invoice template:', error);
      throw error;
    }
  }

  // Delete an invoice template
  static async deleteInvoiceTemplate(id: number): Promise<InvoiceTemplateDeleteResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/${id}/`, 'DELETE');
      return response;
    } catch (error) {
      console.error('Error deleting invoice template:', error);
      throw error;
    }
  }

  // Verify if template name already exists
  static async verifyTemplateName(name: string): Promise<InvoiceTemplateNameVerificationResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/verify-name/?name=${encodeURIComponent(name)}`);
      return response;
    } catch (error) {
      console.error('Error verifying template name:', error);
      throw error;
    }
  }

  // Duplicate an invoice template
  static async duplicateInvoiceTemplate(id: number, data: { name: string; description: string }): Promise<CreateInvoiceTemplateResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/duplicate/${id}/`, 'PUT', data);
      return response;
    } catch (error) {
      console.error('Error duplicating invoice template:', error);
      throw error;
    }
  }
}

export default InvoiceTemplateManagementService; 