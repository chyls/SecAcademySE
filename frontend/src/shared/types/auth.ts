export interface AuthUser {
  id: string;
  username: string;
  email: string;
  avatarInitial: string;
  bio: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string, turnstileToken: string) => Promise<void>;
  register: (username: string, email: string, password: string, turnstileToken: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}
