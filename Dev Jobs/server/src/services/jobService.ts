import { JobPosting } from '../models/JobPosting';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';

interface JobFilter {
  keyword?: string;
  location?: string;
  technologies?: string;
}

export async function listJobs(filter: JobFilter) {
  const query: Record<string, unknown> = {};

  if (filter.keyword) {
    query.$or = [
      { title: { $regex: filter.keyword, $options: 'i' } },
      { description: { $regex: filter.keyword, $options: 'i' } },
    ];
  }
  if (filter.location) {
    query.location = { $regex: filter.location, $options: 'i' };
  }
  if (filter.technologies) {
    const techs = filter.technologies.split(',').map((t) => t.trim()).filter(Boolean);
    if (techs.length) query.technologies = { $in: techs };
  }

  return JobPosting.find(query).populate('company', 'name location logoUrl').sort({ createdAt: -1 });
}

export async function getJob(id: string) {
  const job = await JobPosting.findById(id).populate('company', 'name location website logoUrl');
  if (!job) throw ApiError.notFound('Job posting not found');
  return job;
}

export async function createJob(employerId: string, data: Record<string, unknown>) {
  if (!data.title || !data.description) {
    throw ApiError.badRequest('title and description are required');
  }
  const employer = await User.findById(employerId);
  if (!employer || !employer.company) {
    throw ApiError.badRequest('Employer must have a company to post a job');
  }
  return JobPosting.create({
    title: data.title,
    description: data.description,
    location: data.location,
    technologies: data.technologies || [],
    employmentType: data.employmentType,
    salaryMin: data.salaryMin,
    salaryMax: data.salaryMax,
    status: data.status || 'OPEN',
    company: employer.company,
    employer: employer.id,
  });
}

export async function updateJob(id: string, employerId: string, data: Record<string, unknown>) {
  const job = await JobPosting.findById(id);
  if (!job) throw ApiError.notFound('Job posting not found');
  if (job.employer.toString() !== employerId) {
    throw ApiError.forbidden('Only the owner can modify this job');
  }
  const allowed = [
    'title',
    'description',
    'location',
    'technologies',
    'employmentType',
    'salaryMin',
    'salaryMax',
    'status',
  ] as const;
  for (const key of allowed) {
    if (data[key] !== undefined) (job as unknown as Record<string, unknown>)[key] = data[key];
  }
  await job.save();
  return job;
}

export async function deleteJob(id: string, employerId: string) {
  const job = await JobPosting.findById(id);
  if (!job) throw ApiError.notFound('Job posting not found');
  if (job.employer.toString() !== employerId) {
    throw ApiError.forbidden('Only the owner can delete this job');
  }
  await job.deleteOne();
}
