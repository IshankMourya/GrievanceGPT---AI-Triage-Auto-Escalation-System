export interface User {
  id: string;
  mobile: string;
  name: string;
  email?: string;
  aadhaar_masked?: string;
  is_admin: boolean;
  preferred_language: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
