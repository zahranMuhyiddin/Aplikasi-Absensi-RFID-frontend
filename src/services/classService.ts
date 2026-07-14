import { apiClient } from '../api/apiClient';
import { Class } from '../types';

export interface ClassDetailResponse {
  success: boolean;
  data: Class;
}

export interface ClassFormData {
  class_name: string;
  grade: string;
  homeroom_teacher_id: number;
  academic_year_id: number;
}

export interface AcademicYear {
  id: number;
  year_name: string; // e.g. "2026/2027"
  status: 'active' | 'inactive';
}

export interface Semester {
  id: number;
  semester_name: string; // e.g. "Ganjil" or "Genap"
  academic_year_id: number;
  academic_year_name?: string;
  status: 'active' | 'inactive';
}

export const classService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    academic_year?: string;
  }): Promise<{ success: boolean; data: Class[] }> {
    const response = await apiClient.get<{ success: boolean; data: Class[] }>('/classes', { params });
    return response.data;
  },

  async getById(id: number): Promise<ClassDetailResponse> {
    const response = await apiClient.get<ClassDetailResponse>(`/classes/${id}`);
    return response.data;
  },

  async create(data: ClassFormData): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/classes', data);
    return response.data;
  },

  async update(id: number, data: Partial<ClassFormData>): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/classes/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/classes/${id}`);
    return response.data;
  },

  // Academic Year Helpers
  async getAcademicYears(): Promise<{ success: boolean; data: AcademicYear[] }> {
    const response = await apiClient.get<{ success: boolean; data: AcademicYear[] }>('/academic-years');
    return response.data;
  },

  async createAcademicYear(data: { year_name: string }): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/academic-years', data);
    return response.data;
  },

  async updateAcademicYear(id: number, data: { status: 'active' | 'inactive' }): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/academic-years/${id}`, data);
    return response.data;
  },

  async deleteAcademicYear(id: number): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/academic-years/${id}`);
    return response.data;
  },

  // Semester Helpers
  async getSemesters(): Promise<{ success: boolean; data: Semester[] }> {
    const response = await apiClient.get<{ success: boolean; data: Semester[] }>('/semesters');
    return response.data;
  },

  async createSemester(data: { semester_name: string; academic_year_id: number }): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/semesters', data);
    return response.data;
  },

  async updateSemester(id: number, data: { status: 'active' | 'inactive' }): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/semesters/${id}`, data);
    return response.data;
  },

  async deleteSemester(id: number): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/semesters/${id}`);
    return response.data;
  },
};
