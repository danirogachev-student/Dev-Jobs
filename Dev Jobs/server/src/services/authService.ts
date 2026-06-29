import bcrypt from 'bcryptjs';
import { User, IUser } from '../models/User';
import { Company } from '../models/Company';
import { Role } from '../types';
import { ApiError } from '../utils/ApiError';
import { signToken } from '../utils/jwt';

interface RegisterInput {
  email: string;
  password: string;
  name: string;
  role: Role;
  companyName?: string; // required when role is EMPLOYER
}

function publicUser(user: IUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    headline: user.headline,
    location: user.location,
    bio: user.bio,
    company: user.company,
  };
}

export async function register(input: RegisterInput) {
  const { email, password, name, role, companyName } = input;
  if (!email || !password || !name || !role) {
    throw ApiError.badRequest('email, password, name and role are required');
  }
  if (role !== 'CANDIDATE' && role !== 'EMPLOYER') {
    throw ApiError.badRequest('role must be CANDIDATE or EMPLOYER');
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw ApiError.conflict('Email already registered');

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ email, password: hashed, name, role });

  // An employer gets a company profile created up front.
  if (role === 'EMPLOYER') {
    const company = await Company.create({
      name: companyName || `${name}'s Company`,
      owner: user.id,
    });
    user.company = company.id;
    await user.save();
  }

  const token = signToken({ id: user.id, role: user.role });
  return { token, user: publicUser(user) };
}

export async function login(email: string, password: string) {
  if (!email || !password) throw ApiError.badRequest('email and password are required');

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw ApiError.unauthorized('Invalid credentials');

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw ApiError.unauthorized('Invalid credentials');

  const token = signToken({ id: user.id, role: user.role });
  return { token, user: publicUser(user) };
}

export async function getMe(userId: string) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return publicUser(user);
}

export async function updateProfile(
  userId: string,
  data: Partial<Pick<IUser, 'name' | 'headline' | 'location' | 'bio'>>
) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  const fields: Array<keyof typeof data> = ['name', 'headline', 'location', 'bio'];
  for (const f of fields) {
    if (data[f] !== undefined) (user as IUser)[f] = data[f] as string;
  }
  await user.save();
  return publicUser(user);
}
