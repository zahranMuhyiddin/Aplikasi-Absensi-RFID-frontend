import { apiClient } from '../api/apiClient';
import { Student } from '../types';

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    totalData: number;
    totalPages: number;
  };
}

export interface StudentDetailResponse {
  success: boolean;
  data: Student;
}

export interface StudentFormData {
  nis: string;
  full_name: string;
  gender: 'L' | 'P';
  birth_date: string;
  class_id: number;
  address: string;
}

export const studentService = {
  async getAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    class?: string;
    status?: string;
    sort?: string;
    order?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<Student>> {
    const response = await apiClient.get<PaginatedResponse<Student>>('/students', { params });
    return response.data;
  },

  async getById(id: number): Promise<StudentDetailResponse> {
    const response = await apiClient.get<StudentDetailResponse>(`/students/${id}`);
    return response.data;
  },

  async create(data: StudentFormData): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/students', data);
    return response.data;
  },

  async update(id: number, data: Partial<StudentFormData>): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/students/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/students/${id}`);
    return response.data;
  },
};
