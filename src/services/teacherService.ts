import { apiClient } from '../api/apiClient';
import { Teacher } from '../types';
import { PaginatedResponse } from './studentService';

export interface TeacherDetailResponse {
  success: boolean;
  data: Teacher;
}

export interface TeacherFormData {
  nip: string;
  full_name: string;
  gender: 'L' | 'P';
  phone: string;
  email: string;
  subject_id: number;
}

export const teacherService = {
  async getAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sort?: string;
    order?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<Teacher>> {
    const response = await apiClient.get<PaginatedResponse<Teacher>>('/teachers', { params });
    return response.data;
  },

  async getById(id: number): Promise<TeacherDetailResponse> {
    const response = await apiClient.get<TeacherDetailResponse>(`/teachers/${id}`);
    return response.data;
  },

  async create(data: TeacherFormData): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/teachers', data);
    return response.data;
  },

  async update(id: number, data: Partial<TeacherFormData>): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/teachers/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/teachers/${id}`);
    return response.data;
  },
};
