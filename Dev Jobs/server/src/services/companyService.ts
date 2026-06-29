import { Company } from '../models/Company';
import { ApiError } from '../utils/ApiError';

export async function listCompanies() {
  return Company.find().sort({ createdAt: -1 });
}

export async function getCompany(id: string) {
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');
  return company;
}

export async function createCompany(
  ownerId: string,
  data: { name: string; description?: string; website?: string; location?: string; logoUrl?: string }
) {
  if (!data.name) throw ApiError.badRequest('name is required');
  return Company.create({ ...data, owner: ownerId });
}

export async function updateCompany(id: string, ownerId: string, data: Record<string, unknown>) {
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');
  if (company.owner.toString() !== ownerId) {
    throw ApiError.forbidden('Only the owner can modify this company');
  }
  const allowed = ['name', 'description', 'website', 'location', 'logoUrl'] as const;
  for (const key of allowed) {
    if (data[key] !== undefined) (company as unknown as Record<string, unknown>)[key] = data[key];
  }
  await company.save();
  return company;
}

export async function deleteCompany(id: string, ownerId: string) {
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');
  if (company.owner.toString() !== ownerId) {
    throw ApiError.forbidden('Only the owner can delete this company');
  }
  await company.deleteOne();
}
