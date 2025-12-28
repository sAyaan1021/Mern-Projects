import apiClient from './apiClient';

export interface Scheme {
  id: number;
  title: string;
  description: string;
  short_description?: string;
  state?: string | null;
  district?: string | null;
  eligibility_criteria?: string;
  benefits?: string;
  application_process?: string;
  required_documents?: string;
  contact_information?: string;
  official_website?: string;
  start_date?: string;
  end_date?: string;
  category?: string;
  scheme_code?: string;
  is_featured: boolean;
  is_active: boolean;
  level?: 'state' | 'national';
  created_by_user_id?: string;
  created_at: string;
  updated_at?: string;
}

export interface SchemesResponse {
  schemes: Scheme[];
  total: number;
}

export const schemesService = {
  // Get all schemes with filters
  getSchemes: async (params?: {
    level?: 'state' | 'national';
    state?: string;
    category?: string;
    is_active?: boolean;
    is_featured?: boolean;
    search?: string;
    skip?: number;
    limit?: number;
  }): Promise<Scheme[]> => {
    const response = await apiClient.get<Scheme[]>('/schemes/', { params });
    return response.data;
  },

  // Get scheme by ID
  getScheme: async (schemeId: number): Promise<Scheme> => {
    const response = await apiClient.get<Scheme>(`/schemes/${schemeId}`);
    return response.data;
  },

  // Get schemes for user's state + national schemes
  getMyStateSchemes: async (): Promise<Scheme[]> => {
    const response = await apiClient.get<Scheme[]>('/schemes/my-state');
    return response.data;
  },

  // Get national schemes
  getNationalSchemes: async (): Promise<Scheme[]> => {
    const response = await apiClient.get<Scheme[]>('/schemes/national');
    return response.data;
  },

  // Get state schemes
  getStateSchemes: async (stateName: string): Promise<Scheme[]> => {
    const response = await apiClient.get<Scheme[]>(`/schemes/state/${stateName}`);
    return response.data;
  },
};

