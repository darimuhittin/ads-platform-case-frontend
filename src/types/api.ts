import { User } from "./entities/user";

export interface ApiResponseMultiple<T> {
  items: T[];
  meta: Meta;
}

export interface ApiResponse<T> {
  data: T;
}

export interface Meta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
export interface RegisterResponse {
  message: string;
  /** Only returned by the API outside production (no email is sent there). */
  verificationToken?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}
