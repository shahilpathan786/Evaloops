import api from "@/lib/api";

export interface RegisterData {
  email: string;
  full_name: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
}

export const registerUser = async (data: RegisterData) => {
  const response = await api.post<User>("/auth/register", data);
  return response.data;
};

export const loginUser = async (data: LoginData) => {
  const response = await api.post<TokenResponse>("/auth/login", data);
  return response.data;
};

export const getCurrentUser = async (token: string) => {
  const response = await api.get<User>("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};