import { Role } from '../../../shared/types';

/** Domain entity: an authenticated user. */
export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  headline?: string;
  location?: string;
  bio?: string;
  company?: string;
}

export interface AuthResult {
  token: string;
  user: User;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  role: Role;
  companyName?: string;
}

export interface ProfileInput {
  name?: string;
  headline?: string;
  location?: string;
  bio?: string;
}

/** Contract the data layer must implement (dependency inversion). */
export interface AuthRepository {
  login(email: string, password: string): Promise<AuthResult>;
  register(input: RegisterInput): Promise<AuthResult>;
  me(): Promise<User>;
  updateProfile(input: ProfileInput): Promise<User>;
}
