import { apiClient } from '../api/apiClient';
import { Attendance } from '../types';

export interface AttendanceResponse {
  success: boolean;
  message?: string;
  data: Attendance[];
  pagination?: {
    page: number;
    limit: number;
    totalData: number;
    totalPages: number;
  };
}

export interface AttendanceDetailResponse {
  success: boolean;
  message?: string;
  data: Attendance;
}

export const attendanceService = {
  /**
   * Fetch today's attendance list (GET /attendance)
   */
  async getToday(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    class_id?: number | string;
  }): Promise<AttendanceResponse> {
    const response = await apiClient.get<AttendanceResponse>('/attendance', { params });
    return response.data;
  },

  /**
   * Fetch historical attendance list (GET /attendance/history)
   */
  async getHistory(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    class_id?: number | string;
    start_date?: string;
    end_date?: string;
  }): Promise<AttendanceResponse> {
    const response = await apiClient.get<AttendanceResponse>('/attendance/history', { params });
    return response.data;
  },

  /**
   * Fetch attendance detail by ID (GET /attendance/:id)
   */
  async getById(id: number | string): Promise<AttendanceDetailResponse> {
    const response = await apiClient.get<AttendanceDetailResponse>(`/attendance/${id}`);
    return response.data;
  },
};
