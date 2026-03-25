import { request } from '@umijs/max';

const BASE = '/nest/auth';

export interface AuthResult {
  accessToken: string;
  user: {
    id: number;
    name: string;
    email: string;
    bio?: string;
  };
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface RegisterParams {
  name: string;
  email: string;
  password: string;
  bio?: string;
}

/** 登录 */
export function login(data: LoginParams) {
  return request<AuthResult>(`${BASE}/login`, { method: 'POST', data });
}

/** 注册 */
export function register(data: RegisterParams) {
  return request<AuthResult>(`${BASE}/register`, { method: 'POST', data });
}
