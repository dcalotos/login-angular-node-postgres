export interface User {
  id: number;
  username: string;
  email: string;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ErrorResponse {
  code: string;
  message?: string;
}
