import { apiClient } from '../api/apiClient';
import { ReaderDevice } from '../types';

export interface DeviceInfo {
  id: number;
  device_name: string;
  device_type: 'esp32' | 'raspberry_pi' | 'other';
  location: string;
  status: 'online' | 'offline' | 'maintenance';
  last_heartbeat?: string;
  ip_address?: string;
  mac_address?: string;
  firmware_version?: string;
}

export interface DevicesResponse {
  success: boolean;
  message?: string;
  data: DeviceInfo[];
}

export interface ReadersResponse {
  success: boolean;
  message?: string;
  data: ReaderDevice[];
}

export const monitoringService = {
  /**
   * Fetch all registered IoT devices (GET /monitoring/devices)
   */
  async getDevices(): Promise<DevicesResponse> {
    const response = await apiClient.get<DevicesResponse>('/monitoring/devices');
    return response.data;
  },

  /**
   * Fetch RFID Reader status (GET /monitoring/readers)
   */
  async getReaders(): Promise<ReadersResponse> {
    const response = await apiClient.get<ReadersResponse>('/monitoring/readers');
    return response.data;
  },
};
