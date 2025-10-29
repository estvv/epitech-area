export const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export class ApiException extends Error {
  constructor(public status: number, public message: string, public data?: unknown) {
    super(message);
    this.name = 'ApiException';
  }
}

export interface ApiError {
  error: string;
}
