import { apiClient } from '../api/apiClient';
import { User } from '../types';

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

export interface ProfileResponse {
  success: boolean;
  data: User;
}

export interface ChangePasswordData {
  old_password?: string;
  new_password?: string;
  confirm_password?: string;
}

export const authService = {
  /**
   * Performs authentication using username and password.
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', {
      username,
      password,
    });
    return response.data;
  },

  /**
   * Logs out the user from the session.
   */
  async logout(): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/auth/logout');
    return response.data;
  },

  /**
   * Fetches the profile of the currently logged-in user.
   */
  async getProfile(): Promise<ProfileResponse> {
    const response = await apiClient.get<ProfileResponse>('/auth/profile');
    return response.data;
  },

  /**
   * Updates the password for the current user.
   */
  async changePassword(data: ChangePasswordData): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>('/auth/change-password', data);
    return response.data;
  },
};
