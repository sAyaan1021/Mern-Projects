import apiClient from './apiClient';

export interface Document {
  id: number;
  name: string;
  description?: string;
  file_url: string;
  file_type: string;
  file_size: string;
  is_public: boolean;
  student_id?: number;
  user_id: string;
  uploaded_by_user_id: string;
  created_at: string;
  updated_at?: string;
}

export interface UploadDocumentRequest {
  name: string;
  description?: string;
  is_public?: boolean;
  file: any; // File object
  student_user_id?: string; // For teachers
}

export const documentsService = {
  // Get all documents
  getDocuments: async (): Promise<Document[]> => {
    const response = await apiClient.get<Document[]>('/documents/');
    return response.data;
  },

  // Get document by ID
  getDocument: async (documentId: number): Promise<Document> => {
    const response = await apiClient.get<Document>(`/documents/${documentId}`);
    return response.data;
  },

  // Upload document
  uploadDocument: async (formData: FormData): Promise<Document> => {
    const response = await apiClient.post<Document>('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

