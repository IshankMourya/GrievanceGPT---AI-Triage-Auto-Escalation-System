export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: import('./user').User;
}
