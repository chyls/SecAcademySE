import { requestJson } from '@/infrastructure/api/httpClient';
import type { AuthResponse, AuthUser } from '@/shared/types/auth';

export async function loginApi(email: string, password: string, turnstileToken: string): Promise<AuthResponse> {
  return requestJson<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: { email, password, turnstileToken },
  });
}

export async function registerApi(username: string, email: string, password: string, turnstileToken: string): Promise<AuthResponse> {
  return requestJson<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: { username, email, password, turnstileToken },
  });
}

export async function getMeApi(token: string): Promise<AuthUser> {
  return requestJson<AuthUser>('/api/users/me', {
    token,
  });
}

export async function updateMeApi(
  token: string,
  payload: { username: string; bio: string; avatarInitial: string }
): Promise<AuthUser> {
  return requestJson<AuthUser>('/api/users/me', {
    method: 'PUT',
    token,
    body: payload,
  });
}

export async function changePasswordApi(
  token: string,
  currentPassword: string,
  nextPassword: string
): Promise<{ message: string }> {
  return requestJson<{ message: string }>('/api/users/change-password', {
    method: 'POST',
    token,
    body: { currentPassword, nextPassword },
  });
}
