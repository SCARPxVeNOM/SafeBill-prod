// API service for SafeBill application

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { API_ENDPOINTS, APP_CONFIG } from '../constants';
import { APIResponse } from '../types';

class ApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = API_ENDPOINTS.baseUrl;
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'X-App-Version': APP_CONFIG.version,
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        // Add auth token if available
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => {
        return response;
      },
      async (error) => {
        if (error.response?.status === 401) {
          // Handle token expiration
          await this.handleTokenExpiration();
        }
        return Promise.reject(error);
      }
    );
  }

  private getAuthToken(): string | null {
    // Get token from storage
    // This would typically come from AsyncStorage or secure storage
    return null;
  }

  private async handleTokenExpiration() {
    // Handle token refresh or redirect to login
    console.log('Token expired, redirecting to login');
  }

  // Generic request methods
  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    url: string,
    data?: any,
    config?: any
  ): Promise<APIResponse<T>> {
    try {
      const response: AxiosResponse<APIResponse<T>> = await this.api.request({
        method,
        url,
        data,
        ...config,
      });

      return response.data;
    } catch (error: any) {
      console.error('API request failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Request failed',
      };
    }
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.auth.login, { email, password });
  }

  async register(userData: any): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.auth.register, userData);
  }

  async refreshToken(): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.auth.refresh);
  }

  async logout(): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.auth.logout);
  }

  // Product endpoints
  async getProducts(): Promise<APIResponse<any[]>> {
    return this.request('GET', API_ENDPOINTS.products.list);
  }

  async createProduct(productData: any): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.products.create, productData);
  }

  async updateProduct(id: string, productData: any): Promise<APIResponse<any>> {
    return this.request('PUT', API_ENDPOINTS.products.update.replace(':id', id), productData);
  }

  async deleteProduct(id: string): Promise<APIResponse<any>> {
    return this.request('DELETE', API_ENDPOINTS.products.delete.replace(':id', id));
  }

  async searchProducts(query: string): Promise<APIResponse<any[]>> {
    return this.request('GET', `${API_ENDPOINTS.products.search}?q=${encodeURIComponent(query)}`);
  }

  // Warranty endpoints
  async getWarranties(): Promise<APIResponse<any[]>> {
    return this.request('GET', API_ENDPOINTS.warranties.list);
  }

  async createWarranty(warrantyData: any): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.warranties.create, warrantyData);
  }

  async updateWarranty(id: string, warrantyData: any): Promise<APIResponse<any>> {
    return this.request('PUT', API_ENDPOINTS.warranties.update.replace(':id', id), warrantyData);
  }

  async deleteWarranty(id: string): Promise<APIResponse<any>> {
    return this.request('DELETE', API_ENDPOINTS.warranties.delete.replace(':id', id));
  }

  // Document endpoints
  async uploadDocument(formData: FormData): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.documents.upload, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  async processDocument(documentId: string): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.documents.process, { documentId });
  }

  async getDocuments(): Promise<APIResponse<any[]>> {
    return this.request('GET', API_ENDPOINTS.documents.list);
  }

  async deleteDocument(id: string): Promise<APIResponse<any>> {
    return this.request('DELETE', API_ENDPOINTS.documents.delete.replace(':id', id));
  }

  // AI endpoints
  async chatWithAI(message: string, context?: any): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.ai.chat, { message, context });
  }

  async extractDocumentData(documentId: string): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.ai.extract, { documentId });
  }

  async summarizeDocument(documentId: string): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.ai.summarize, { documentId });
  }

  // Reminder endpoints
  async getReminders(): Promise<APIResponse<any[]>> {
    return this.request('GET', API_ENDPOINTS.reminders.list);
  }

  async createReminder(reminderData: any): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.reminders.create, reminderData);
  }

  async updateReminder(id: string, reminderData: any): Promise<APIResponse<any>> {
    return this.request('PUT', API_ENDPOINTS.reminders.update.replace(':id', id), reminderData);
  }

  async deleteReminder(id: string): Promise<APIResponse<any>> {
    return this.request('DELETE', API_ENDPOINTS.reminders.delete.replace(':id', id));
  }

  // Claim endpoints
  async getClaims(): Promise<APIResponse<any[]>> {
    return this.request('GET', API_ENDPOINTS.claims.list);
  }

  async createClaim(claimData: any): Promise<APIResponse<any>> {
    return this.request('POST', API_ENDPOINTS.claims.create, claimData);
  }

  async updateClaim(id: string, claimData: any): Promise<APIResponse<any>> {
    return this.request('PUT', API_ENDPOINTS.claims.update.replace(':id', id), claimData);
  }

  async deleteClaim(id: string): Promise<APIResponse<any>> {
    return this.request('DELETE', API_ENDPOINTS.claims.delete.replace(':id', id));
  }
}

export default new ApiService();

