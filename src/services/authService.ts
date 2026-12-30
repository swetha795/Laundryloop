
import api from './api';
import type { UserProfile } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
}

interface BackendUser {
  id: string;
  fullName: string;
  registerNumber?: string;
  email: string;
  role: 'student' | 'admin';
  hostelBlock?: string;
  roomNumber?: string;
  createdAt?: string;
}

interface BackendAuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: BackendUser;
  };
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

async function login(
  endpoint: string,
  payload: LoginPayload
): Promise<AuthResponse> {
  const response = await api.post<BackendAuthResponse>(endpoint, payload);
  const { token, user } = response.data.data;

  const profile: UserProfile = {
    id: user.id,
    fullName: user.fullName,
    registerNumber: user.registerNumber,
    email: user.email,
    role: user.role,
    hostelBlock: user.hostelBlock,
    roomNumber: user.roomNumber,
    joinedDate: user.createdAt || new Date().toISOString(),
  };

  return { token, user: profile };
}

export const authService = {
  loginStudent: (payload: LoginPayload) =>
    login('/auth/login', payload),

  loginAdmin: (payload: LoginPayload) =>
    login('/auth/admin/login', payload),
};
