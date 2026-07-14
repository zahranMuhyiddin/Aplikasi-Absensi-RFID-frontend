import { apiClient } from '../api/apiClient';
import { Subject } from '../types';

export interface SubjectDetailResponse {
  success: boolean;
  data: Subject;
}

export interface SubjectFormData {
  subject_code: string;
  subject_name: string;
  description?: string;
}

export const subjectService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{ success: boolean; data: Subject[] }> {
    const response = await apiClient.get<{ success: boolean; data: Subject[] }>('/subjects', { params });
    return response.data;
  },

  async getById(id: number): Promise<SubjectDetailResponse> {
    const response = await apiClient.get<SubjectDetailResponse>(`/subjects/${id}`);
    return response.data;
  },

  async create(data: SubjectFormData): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/subjects', data);
    return response.data;
  },

  async update(id: number, data: Partial<SubjectFormData>): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/subjects/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/subjects/${id}`);
    return response.data;
  },
};
