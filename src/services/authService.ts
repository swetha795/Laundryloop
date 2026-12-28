import api from './api';
import type { UserProfile } from '../types';

export interface RegisterPayload {
  fullName: string;
  registerNumber: string;
  email: string;
  hostelBlock: string;
  roomNumber: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  role?: 'student' | 'admin';
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

/**
 * Proposed Auth API contracts for future backend integration.
 * Endpoints are NOT live in this frontend-only build.
 */
export const authService = {
  /** POST /api/auth/register */
  register: (payload: RegisterPayload) =>
    api.post<AuthResponse>('/auth/register', payload),

  /** POST /api/auth/login */
  login: (payload: LoginPayload) =>
    api.post<AuthResponse>('/auth/login', payload),
};
