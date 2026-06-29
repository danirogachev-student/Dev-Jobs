import { api } from '../../../shared/api/client';
import { AuthRepository, AuthResult, ProfileInput, RegisterInput, User } from '../domain/types';

/** Data-layer implementation of the AuthRepository contract. */
export const authRepository: AuthRepository = {
  async login(email, password) {
    const { data } = await api.post<AuthResult>('/login', { email, password });
    return data;
  },
  async register(input: RegisterInput) {
    const { data } = await api.post<AuthResult>('/register', input);
    return data;
  },
  async me() {
    const { data } = await api.get<User>('/me');
    return data;
  },
  async updateProfile(input: ProfileInput) {
    const { data } = await api.put<User>('/profile', input);
    return data;
  },
};
