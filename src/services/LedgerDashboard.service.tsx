import { authorizedapiCall } from '../utils/api_util.service';

// Dashboard Stats Interface
export interface DashboardStats {
  total_hotels: number;
  companies: number;
  active_invoices: number;
  overdue_invoices_count: number;
  pending_invoices: number;
  paid_invoices_today: number;
  total_outstanding_amount: number;
  paid_this_month: number;
  overdue_percentage: number;
  average_payment_time: number;
}

// Recent Activity Interface
export interface RecentActivity {
  id: number;
  user_name: string;
  property_name: string;
  action: string;
  description: string;
  timestamp: string;
  content_type_name: string;
  object_id: number;
}

export interface RecentActivitiesResponse {
  activities: RecentActivity[];
  total_count: number;
  has_more: boolean;
}

// Top Vendor Interface
export interface TopVendor {
  vendor_id: number;
  vendor_name: string;
  total_invoices: number;
  total_outstanding: number;
  overdue_invoices: number;
  last_invoice_date: string;
}

// Aging Analysis Interface
export interface AgingAnalysis {
  label: string;
  days_range: string;
  count: number;
  amount: number;
  percentage: number;
}

// Dashboard Response Interface
export interface DashboardResponse {
  success: boolean;
  data: {
    stats: DashboardStats;
    recent_activities: RecentActivitiesResponse;
    top_vendors: TopVendor[];
    aging_analysis: AgingAnalysis[];
  };
  status: number;
}

// Open Invoice Interface
export interface OpenInvoiceVendor {
  id: number;
  name: string;
  company_name: string;
}

export interface OpenInvoice {
  id: number;
  invoice_number: string;
  vendor: OpenInvoiceVendor;
  amount: number;
  currency: string;
  due_date: string;
  status: string;
  days_overdue: number;
  actions: string[];
}

export interface OpenInvoicesResponse {
  success: boolean;
  data: {
    results: OpenInvoice[];
    count: number;
    next: boolean;
    previous: boolean;
    current_page: number;
    total_pages: number;
  };
  status: number;
}

// Filter Options Interfaces
export interface Property {
  id: number;
  name: string;
}

// Property Financial Summary Interface
export interface PropertyFinancialSummary {
  property_id: number;
  property_name: string;
  total_invoices: number;
  total_amount: number;
  outstanding_amount: number;
  overdue_amount: number;
  paid_amount: number;
  overdue_count: number;
  average_payment_days: number;
  last_invoice_date?: string;
}

export interface PropertyFinancialResponse {
  success: boolean;
  data: PropertyFinancialSummary[];
  status: number;
}

export interface Vendor {
  id: number;
  name: string;
  company_name: string;
}

export interface StatusOption {
  value: string;
  label: string;
}

export interface AgingBracket {
  value: string;
  label: string;
}

export interface FiltersResponse {
  success: boolean;
  data: {
    properties: Property[];
    vendors: Vendor[];
    status_options: StatusOption[];
    aging_brackets: AgingBracket[];
  };
  status: number;
}

// Service Class
export class LedgerDashboardService {
  
  // Get complete dashboard data
  static async getDashboardData(propertyId: number): Promise<DashboardResponse> {
    try {
      const response = await authorizedapiCall(`/ledger/dashboard/?property_id=${propertyId}`, 'GET');
      return response;
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  }

  // Get dashboard stats only
  static async getDashboardStats(propertyId: number): Promise<{ success: boolean; data: DashboardStats; status: number }> {
    try {
      const response = await authorizedapiCall(`/ledger/dashboard/stats/?property_id=${propertyId}`, 'GET');
      return response;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  }

  // Get aging analysis
  static async getAgingAnalysis(propertyId: number): Promise<{ success: boolean; data: AgingAnalysis[]; status: number }> {
    try {
      const response = await authorizedapiCall(`/ledger/dashboard/aging/?property_id=${propertyId}`, 'GET');
      return response;
    } catch (error) {
      console.error('Error fetching aging analysis:', error);
      throw error;
    }
  }

  // Get recent activities
  static async getRecentActivities(propertyId: number, limit: number = 10): Promise<{ success: boolean; data: RecentActivitiesResponse; status: number }> {
    try {
      const response = await authorizedapiCall(`/ledger/dashboard/activities/?property_id=${propertyId}&limit=${limit}`, 'GET');
      return response;
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      throw error;
    }
  }

  // Get open invoices
  static async getOpenInvoices(
    propertyId: number,
    status: string = 'open,overdue',
    page: number = 1,
    pageSize: number = 20,
    search: string = '',
    ordering: string = '-due_date'
  ): Promise<OpenInvoicesResponse> {
    try {
      const params = new URLSearchParams({
        property_id: propertyId.toString(),
        status,
        page: page.toString(),
        page_size: pageSize.toString(),
        search,
        ordering
      });
      
      const response = await authorizedapiCall(`/ledger/dashboard/open-invoices/?${params}`, 'GET');
      return response;
    } catch (error) {
      console.error('Error fetching open invoices:', error);
      throw error;
    }
  }

  // Get filter options
  static async getFilters(propertyId: number): Promise<FiltersResponse> {
    try {
      const response = await authorizedapiCall(`/ledger/dashboard/filters/?property_id=${propertyId}`, 'GET');
      return response;
    } catch (error) {
      console.error('Error fetching filters:', error);
      throw error;
    }
  }

  // Get property financial summary
  static async getPropertyFinancialSummary(): Promise<PropertyFinancialResponse> {
    try {
      const response = await authorizedapiCall(`/ledger/dashboard/properties/`, 'GET');
      return response;
    } catch (error) {
      console.error('Error fetching property financial summary:', error);
      throw error;
    }
  }

  // Export aging analysis
  static async exportAgingAnalysis(propertyId: number, format: 'excel' | 'csv'): Promise<void> {
    try {
      const response = await authorizedapiCall(`/ledger/dashboard/export/aging/?property_id=${propertyId}&format=${format}`, 'GET');
      
      // Create and trigger download
      const blob = new Blob([response], { 
        type: format === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `aging-analysis-${propertyId}.${format === 'excel' ? 'xlsx' : 'csv'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting aging analysis:', error);
      throw error;
    }
  }

  // Export invoices
  static async exportInvoices(
    propertyId: number, 
    format: 'excel' | 'csv',
    status: string = 'open,overdue',
    vendorId?: number,
    search?: string
  ): Promise<void> {
    try {
      const params = new URLSearchParams({
        property_id: propertyId.toString(),
        format,
        status
      });
      
      if (vendorId) params.append('vendor_id', vendorId.toString());
      if (search) params.append('search', search);

      const response = await authorizedapiCall(`/ledger/dashboard/export/invoices/?${params}`, 'GET');
      
      // Create and trigger download
      const blob = new Blob([response], { 
        type: format === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoices-${propertyId}.${format === 'excel' ? 'xlsx' : 'csv'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting invoices:', error);
      throw error;
    }
  }
} 