import { apiClient } from '../api/apiClient';
import { RFIDCard } from '../types';

export interface RFIDCardsResponse {
  success: boolean;
  message?: string;
  data: RFIDCard[];
  pagination?: {
    page: number;
    limit: number;
    totalData: number;
    totalPages: number;
  };
}

export interface RFIDAssignPayload {
  uid: string;
  owner_type: 'student' | 'teacher';
  owner_id: number;
}

export const rfidService = {
  /**
   * Fetch all RFID cards
   */
  async getCards(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Promise<RFIDCardsResponse> {
    const response = await apiClient.get<RFIDCardsResponse>('/rfid/cards', { params });
    return response.data;
  },

  /**
   * Register a new RFID card manually
   */
  async createCard(data: { uid: string; status?: string }): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/rfid/cards', data);
    return response.data;
  },

  /**
   * Update an RFID card's status or properties
   */
  async updateCard(id: number | string, data: Partial<RFIDCard>): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/rfid/cards/${id}`, data);
    return response.data;
  },

  /**
   * Delete an RFID card
   */
  async deleteCard(id: number | string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/rfid/cards/${id}`);
    return response.data;
  },

  /**
   * Assign an RFID card to an owner (student or teacher)
   */
  async assignCard(payload: RFIDAssignPayload): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/rfid/assign', payload);
    return response.data;
  },
};
