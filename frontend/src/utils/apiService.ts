import { environment } from "../config/environment";
import { AuthService } from "../services/authService";

interface CustomError extends Error {
  status?: number;
  details?: Record<string, unknown>;
}

interface ApiErrorDetails {
  message?: string;
  member?: string | string[];
  membership_number?: string | string[];
  club?: string | string[];
  join_date?: string | string[];
  fee_paid_date?: string | string[];
  error?: string | string[];
  detail?: string | unknown;
  [key: string]: unknown;
}

interface ExtendedApiError extends Error {
  originalError?: unknown;
  endpoint?: string;
}

export class ApiService {
  private baseUrl = environment.apiUrl;

  private getHeaders(
    isFormData = false,
    is_file_data = false,
  ): Record<string, string> {
    const accessToken = AuthService.getAccessToken();
    const headers: Record<string, string> = {};

    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }
    if (is_file_data) {
      // headers['Content-Type'] = 'multipart/form-data';
    }

    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    return headers;
  }

  private async handleApiError(error: unknown, endpoint: string): Promise<never> {
    console.error(`API Error (${endpoint}):`, error);

    const apiError = new Error(this.getErrorMessage(error)) as ExtendedApiError;
    apiError.name = "ApiError";
    apiError.originalError = error;
    apiError.endpoint = endpoint;

    throw apiError;
  }

  private getErrorMessage(error: unknown): string {
    const err = error as CustomError & { details?: ApiErrorDetails };

    if (err.status === 401) {
      AuthService.logout();
      return "Your session has expired. Please login again.";
    }

    if (err.details?.message) {
      return err.details.message;
    }

    if (err.details?.detail) {
      return typeof err.details.detail === "string"
        ? err.details.detail
        : String(err.details.detail);
    }

    if (err.status === 404) {
      return "The requested resource was not found.";
    }

    if (err.status === 500) {
      return "An internal server error occurred. Please try again later.";
    }

    // Handle APIs that return an `errors` object with field-specific messages
    if (err.details && typeof err.details === "object" && (err.details as Record<string, unknown>).errors) {
      const errorObj = (err.details as Record<string, unknown>).errors as Record<string, unknown>;
      const messages: string[] = [];
      for (const val of Object.values(errorObj)) {
        if (typeof val === "string" && val.trim()) messages.push(val);
        else if (Array.isArray(val) && val.length) messages.push(String(val[0]));
        else if (typeof val === "object" && val !== null) {
          const first = Object.values(val)[0];
          if (typeof first === "string") messages.push(first);
          else if (Array.isArray(first) && first.length) messages.push(String(first[0]));
        }
      }
      if (messages.length) return messages.join(". ");
    }

    if (err.details && typeof err.details === "object") {
      const priorityKeys: (keyof ApiErrorDetails)[] = [
        "member",
        "membership_number",
        "club",
        "join_date",
        "fee_paid_date",
        "error",
      ];

      for (const key of priorityKeys) {
        const value = err.details[key];
        if (typeof value === "string" && value.trim()) {
          return value;
        }
        if (Array.isArray(value) && value.length > 0) {
          return String(value[0]);
        }
      }

      const firstValue = Object.values(err.details)[0];
      if (typeof firstValue === "string" && firstValue.trim()) {
        return firstValue;
      }
      if (Array.isArray(firstValue) && firstValue.length > 0) {
        return String(firstValue[0]);
      }
    }

    return "Something went wrong. Please try again.";
  }

  private async request(
    endpoint: string,
    options: RequestInit = {},
    isFormData = false,
    is_file_data = false,
  ): Promise<unknown> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = this.getHeaders(isFormData, is_file_data);

    const defaultOptions: RequestInit = {
      headers: { ...headers, ...(options.headers as Record<string, string>) },
    };

    let attempt = 0;
    while (attempt < environment.maxRetries) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(
          () => controller.abort(),
          environment.apiTimeout,
        );

        try {
          const response = await fetch(url, {
            ...defaultOptions,
            ...options,
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const error = new Error("API request failed") as CustomError;
            error.status = response.status;
            error.details = errorData;
            throw error;
          }

          return await response.json();
        } finally {
          clearTimeout(timeoutId);
        }
      } catch (error: unknown) {
        attempt++;
        if ((error as Error).name === "AbortError") {
          throw new Error("Request timeout. Please try again.");
        }
        const status = (error as CustomError).status;
        const isClientError = typeof status === "number" && status >= 400 && status < 500;
        if (isClientError || attempt === environment.maxRetries) {
          return this.handleApiError(error, endpoint);
        }
        await new Promise((resolve) =>
          setTimeout(resolve, environment.retryDelay),
        );
      }
    }
  }

  async get<T = unknown>(url: string): Promise<T> {
    return this.request(url) as Promise<T>;
  }

  async getBlob(url: string): Promise<Blob> {
    const endpoint = url;
    const fullUrl = `${this.baseUrl}${endpoint}`;
    const headers = this.getHeaders(false, true);

    let attempt = 0;

    while (attempt < environment.maxRetries) {
      try {
        const controller = new AbortController();

        const timeoutId = setTimeout(
          () => controller.abort(),
          environment.apiTimeout,
        );

        try {
          const response = await fetch(fullUrl, {
            method: "GET",
            headers,
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));

            const error = new Error("API request failed") as CustomError;
            error.status = response.status;
            error.details = errorData;

            throw error;
          }

          return await response.blob();
        } finally {
          clearTimeout(timeoutId);
        }
      } catch (error: unknown) {
        attempt++;

        if ((error as Error).name === "AbortError") {
          throw new Error("Request timeout. Please try again.");
        }

        if (attempt === environment.maxRetries) {
          return this.handleApiError(error, endpoint);
        }

        await new Promise((resolve) =>
          setTimeout(resolve, environment.retryDelay),
        );
      }
    }

    throw new Error("Download failed.");
  }

  async postBlob(url: string, data: unknown): Promise<Blob> {
    const endpoint = url;
    const fullUrl = `${this.baseUrl}${endpoint}`;
    const headers = this.getHeaders(false, false);

    let attempt = 0;

    while (attempt < environment.maxRetries) {
      try {
        const controller = new AbortController();

        const timeoutId = setTimeout(
          () => controller.abort(),
          environment.apiTimeout,
        );

        try {
          const response = await fetch(fullUrl, {
            method: "POST",
            headers,
            body: JSON.stringify(data),
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));

            const error = new Error("API request failed") as CustomError;
            error.status = response.status;
            error.details = errorData;

            throw error;
          }

          return await response.blob();
        } finally {
          clearTimeout(timeoutId);
        }
      } catch (error: unknown) {
        attempt++;

        if ((error as Error).name === "AbortError") {
          throw new Error("Request timeout. Please try again.");
        }

        if (attempt === environment.maxRetries) {
          return this.handleApiError(error, endpoint);
        }

        await new Promise((resolve) =>
          setTimeout(resolve, environment.retryDelay),
        );
      }
    }

    throw new Error("Download failed.");
  }

  async post<T = unknown>(url: string, data: unknown): Promise<T> {
    return this.request(url, {
      method: "POST",
      body: JSON.stringify(data),
    }) as Promise<T>;
  }

  async postFormData<T = unknown>(url: string, formData: FormData): Promise<T> {
    return this.request(
      url,
      {
        method: "POST",
        body: formData,
      },
      true,
      true,
    ) as Promise<T>;
  }

  async putFormData<T = unknown>(url: string, formData: FormData): Promise<T> {
    return this.request(
      url,
      {
        method: "PUT",
        body: formData,
      },
      true,
      true,
    ) as Promise<T>;
  }

  async put<T = unknown>(url: string, data: unknown): Promise<T> {
    return this.request(url, {
      method: "PUT",
      body: JSON.stringify(data),
    }) as Promise<T>;
  }

  async patch<T = unknown>(url: string, data: unknown): Promise<T> {
    return this.request(url, {
      method: "PATCH",
      body: JSON.stringify(data),
    }) as Promise<T>;
  }

  async delete<T = unknown>(url: string): Promise<T> {
    return this.request(url, {
      method: "DELETE",
    }) as Promise<T>;
  }
}

export const apiService = new ApiService();
