import axios, { AxiosInstance } from "axios";

import { navigate } from "./navigationHelper";
import { toast } from "sonner";
import { store } from "@/redux/store";
import { logoutSuccess } from "@/redux/slices/authSlice";
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  UserProfile,
  ApiResponse,
  ApiResponseMultiple,
} from "@/types/api";
import { Listing } from "@/types/entities/listing";
import { Category } from "@/types/entities/category";
import { Province } from "@/types/entities/province";

import { API_URL } from "@/lib/config";

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<AuthResponse> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors = () => {
    // Request interceptor for adding auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("accessToken");
        if (token) {
          config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Response interceptor for handling token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // If 401 error and not already retrying
        if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          originalRequest.url !== "/auth/login" &&
          originalRequest.url !== "/auth/refresh-token" // Prevent endless loop if refresh itself fails
        ) {
          originalRequest._retry = true;

          try {
            // Use a singleton promise for refreshing to prevent multiple refresh requests
            if (!this.refreshPromise) {
              const refreshToken = localStorage.getItem("refreshToken");
              if (!refreshToken) {
                throw new Error("No refresh token available");
              }

              this.refreshPromise = this.client
                .post<AuthResponse>("/auth/refresh-token", { refreshToken })
                .then((response) => response.data);
            }

            const tokenData = await this.refreshPromise;
            this.refreshPromise = null;

            // Update tokens in storage
            localStorage.setItem("accessToken", tokenData.accessToken);
            localStorage.setItem("refreshToken", tokenData.refreshToken);

            // Retry the original request with new token
            originalRequest.headers["Authorization"] =
              `Bearer ${tokenData.accessToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            this.refreshPromise = null; // Reset promise on error
            // Clear tokens and redirect to login
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            toast.error("Session expired, please login again");
            navigate("/login");
            store.dispatch(logoutSuccess());
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      },
    );
  };

  // Auth Endpoints
  register = async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await this.client.post<RegisterResponse>(
      "/auth/register",
      data,
    );
    // The API only returns the token outside production, where no email is
    // sent; jump straight to the verification page in that case.
    if (response.data.verificationToken) {
      window.location.href = `/register/verify/${response.data.verificationToken}`;
    }
    return response.data;
  };

  login = async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await this.client.post<AuthResponse>("/auth/login", data);
    localStorage.setItem("accessToken", response.data.accessToken);
    localStorage.setItem("refreshToken", response.data.refreshToken);
    return response.data;
  };

  verifyEmail = async (
    token: string,
  ): Promise<ApiResponse<{ message: string }>> => {
    const response = await this.client.get<ApiResponse<{ message: string }>>(
      `/auth/verify/${token}`,
    );
    return response.data;
  };

  logout = async (): Promise<void> => {
    try {
      await this.client.post("/auth/logout");
    } finally {
      // Sign out locally even if the server call fails.
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    }
  };

  // User Endpoints
  getUserProfile = async (): Promise<UserProfile> => {
    const response = await this.client.get<UserProfile>("/users/profile");
    return response.data;
  };

  // Listings Endpoints
  getListings = async (params?: {
    category?: string;
    province?: string;
    district?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponseMultiple<Listing>> => {
    const response = await this.client.get<ApiResponseMultiple<Listing>>(
      "/listings",
      { params },
    );
    return response.data;
  };

  getListingBySlug = async (slug: string): Promise<Listing> => {
    const response = await this.client.get<Listing>(`/listings/slug/${slug}`);
    return response.data;
  };

  createListing = async (data: FormData): Promise<Listing> => {
    const response = await this.client.post<Listing>(`/listings`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  };

  updateListing = async (id: string, data: FormData): Promise<Listing> => {
    const response = await this.client.patch<Listing>(`/listings/${id}`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  };

  deleteListing = async (id: string): Promise<void> => {
    await this.client.delete(`/listings/${id}`);
  };

  // Categories Endpoints
  getCategories = async (): Promise<ApiResponseMultiple<Category>> => {
    const response =
      await this.client.get<ApiResponseMultiple<Category>>("/categories");
    return response.data;
  };

  // Locations Endpoints
  getProvinces = async (): Promise<ApiResponseMultiple<Province>> => {
    const response = await this.client.get<ApiResponseMultiple<Province>>(
      "/locations/provinces",
    );
    return response.data;
  };

  getMyListings = async (): Promise<ApiResponseMultiple<Listing>> => {
    const response =
      await this.client.get<ApiResponseMultiple<Listing>>(`/listings/my`);
    return response.data;
  };
}

const apiClient = new ApiClient();
export default apiClient;
