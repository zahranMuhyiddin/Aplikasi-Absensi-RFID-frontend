import { apiClient } from '../api/apiClient';

export interface DashboardSummary {
  students: number;
  teachers: number;
  todayAttendance: number;
  todayLate: number;
  todayAbsent: number;
  onlineReaders: number;
  offlineReaders: number;
}

export interface DashboardStatistics {
  present: number;
  late: number;
  permission: number;
  sick: number;
  absent: number;
}

export interface DashboardChartItem {
  label: string;
  attendance: number;
}

export interface RecentAttendanceItem {
  name: string;
  class: string;
  time: string;
  status: 'present' | 'late' | 'permission' | 'sick' | 'absent';
}

export interface DeviceStatusItem {
  device: string;
  status: 'online' | 'offline' | 'maintenance';
  lastHeartbeat: string;
}

export interface DashboardSummaryResponse {
  success: boolean;
  message: string;
  data: DashboardSummary;
}

export interface DashboardStatisticsResponse {
  success: boolean;
  data: DashboardStatistics;
}

export interface DashboardChartResponse {
  success: boolean;
  data: DashboardChartItem[];
}

export interface RecentAttendanceResponse {
  success: boolean;
  data: RecentAttendanceItem[];
}

export interface DeviceStatusResponse {
  success: boolean;
  data: DeviceStatusItem[];
}

export const dashboardService = {
  /**
   * Fetch main summary data for the dashboard.
   */
  async getSummary(): Promise<DashboardSummaryResponse> {
    const response = await apiClient.get<DashboardSummaryResponse>('/dashboard');
    return response.data;
  },

  /**
   * Fetch detailed attendance statistics.
   */
  async getStatistics(): Promise<DashboardStatisticsResponse> {
    const response = await apiClient.get<DashboardStatisticsResponse>('/dashboard/statistics');
    return response.data;
  },

  /**
   * Fetch attendance chart data.
   */
  async getChart(type: 'daily' | 'weekly' | 'monthly' | 'semester' = 'daily'): Promise<DashboardChartResponse> {
    const response = await apiClient.get<DashboardChartResponse>(`/dashboard/chart?type=${type}`);
    return response.data;
  },

  /**
   * Fetch list of recent attendance scans.
   */
  async getRecent(limit = 10): Promise<RecentAttendanceResponse> {
    const response = await apiClient.get<RecentAttendanceResponse>(`/dashboard/recent?limit=${limit}`);
    return response.data;
  },

  /**
   * Fetch status of reader devices.
   */
  async getDeviceStatus(): Promise<DeviceStatusResponse> {
    const response = await apiClient.get<DeviceStatusResponse>('/dashboard/device-status');
    return response.data;
  }
};
