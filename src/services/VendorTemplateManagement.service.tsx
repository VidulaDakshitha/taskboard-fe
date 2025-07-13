import { authorizedapiCall } from "../utils/api_util.service";

export interface VendorTemplateAttribute {
  id?: number;
  name: string;
  field_type: string;
  is_required: boolean;
  is_active: boolean;
  placeholder: string;
  help_text: string;
  validation_regex?: string;
  sort_order: number;
  options?: VendorTemplateAttributeOption[];
}

export interface VendorTemplateAttributeOption {
  id?: number;
  name: string;
  value: string;
  is_active: boolean;
  sort_order: number;
}

export interface VendorTemplate {
  id?: number;
  name: string;
  description: string;
  is_active: boolean;
  name_is_active: boolean;
  company_name_is_active: boolean;
  contact_person_is_active: boolean;
  email_is_active: boolean;
  phone_is_active: boolean;
  address_is_active: boolean;
  status_is_active: boolean;
  created_by_id?: number;
  created_on?: string;
  updated_by_id?: number;
  updated_on?: string;
  custom_attributes: VendorTemplateAttribute[];
}

export interface CreateVendorTemplatePayload {
  name: string;
  description: string;
  is_active: boolean;
  name_is_active: boolean;
  company_name_is_active: boolean;
  contact_person_is_active: boolean;
  email_is_active: boolean;
  phone_is_active: boolean;
  address_is_active: boolean;
  status_is_active: boolean;
  attributes: VendorTemplateAttribute[];
}

export interface UpdateVendorTemplatePayload {
  name?: string;
  description?: string;
  is_active?: boolean;
  name_is_active?: boolean;
  company_name_is_active?: boolean;
  contact_person_is_active?: boolean;
  email_is_active?: boolean;
  phone_is_active?: boolean;
  address_is_active?: boolean;
  status_is_active?: boolean;
  attributes?: VendorTemplateAttribute[];
}

export interface VendorTemplateListResponse {
  status: number;
  message: string;
  data: VendorTemplate[];
  count: number;
}

export interface VendorTemplateResponse {
  status: number;
  message: string;
  data: VendorTemplate;
  count: null;
}

export interface CreateVendorTemplateResponse {
  status: number;
  message: string;
  data: { template_id: number };
  count: null;
}

export interface VendorTemplateDeleteResponse {
  status: number;
  message: string;
}

export interface VendorTemplateNameVerificationResponse {
  status: number;
  message: string;
  data: {
    name_exists: boolean;
    template_id: number | null;
  };
  count: null;
}

export class VendorTemplateManagementService {
  private static baseUrl = '/ledger/vendor-templates';

  // Create a new vendor template
  static async createVendorTemplate(data: CreateVendorTemplatePayload): Promise<CreateVendorTemplateResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/`, 'POST', data);
      return response;
    } catch (error) {
      console.error('Error creating vendor template:', error);
      throw error;
    }
  }

  // Get all vendor templates with pagination and filtering
  static async getVendorTemplates(params?: { page?: number; limit?: number; search?: string }): Promise<VendorTemplateListResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);

      const url = `${this.baseUrl}/?${queryParams.toString()}`;
      const response = await authorizedapiCall(url);
      return response;
    } catch (error) {
      console.error('Error fetching vendor templates:', error);
      throw error;
    }
  }

  // Get a specific vendor template by ID
  static async getVendorTemplateById(id: number): Promise<VendorTemplateResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/${id}/`);
      return response;
    } catch (error) {
      console.error('Error fetching vendor template:', error);
      throw error;
    }
  }

  // Update a vendor template
  static async updateVendorTemplate(id: number, data: UpdateVendorTemplatePayload): Promise<VendorTemplateResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/${id}/`, 'PUT', data);
      return response;
    } catch (error) {
      console.error('Error updating vendor template:', error);
      throw error;
    }
  }

  // Delete a vendor template
  static async deleteVendorTemplate(id: number): Promise<VendorTemplateDeleteResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/${id}/`, 'DELETE');
      return response;
    } catch (error) {
      console.error('Error deleting vendor template:', error);
      throw error;
    }
  }

  // Verify if template name already exists
  static async verifyTemplateName(name: string): Promise<VendorTemplateNameVerificationResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/verify-name/?name=${encodeURIComponent(name)}`);
      return response;
    } catch (error) {
      console.error('Error verifying template name:', error);
      throw error;
    }
  }

  // Duplicate a vendor template
  static async duplicateVendorTemplate(id: number, data: { name: string; description: string }): Promise<CreateVendorTemplateResponse> {
    try {
      const response = await authorizedapiCall(`${this.baseUrl}/duplicate/${id}/`, 'PUT', data);
      return response;
    } catch (error) {
      console.error('Error duplicating vendor template:', error);
      throw error;
    }
  }
}

export default VendorTemplateManagementService; 