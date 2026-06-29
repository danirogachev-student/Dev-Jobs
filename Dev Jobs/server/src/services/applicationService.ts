import { Application, ApplicationStatus } from '../models/Application';
import { JobPosting } from '../models/JobPosting';
import { Interview } from '../models/Interview';
import { AuthUser } from '../types';
import { ApiError } from '../utils/ApiError';

const VALID_STATUSES: ApplicationStatus[] = ['SUBMITTED', 'REVIEWING', 'ACCEPTED', 'REJECTED'];

/** Applications scoped to the caller: candidates see their own, employers see theirs. */
export async function listApplications(user: AuthUser) {
  const query = user.role === 'EMPLOYER' ? { employer: user.id } : { candidate: user.id };
  return Application.find(query)
    .populate('job', 'title location status')
    .populate('candidate', 'name email headline')
    .populate('cv coverLetter', 'title kind fileName originalName')
    .sort({ createdAt: -1 });
}

export async function listJobApplications(jobId: string, employerId: string) {
  const job = await JobPosting.findById(jobId);
  if (!job) throw ApiError.notFound('Job posting not found');
  if (job.employer.toString() !== employerId) {
    throw ApiError.forbidden('Only the job owner can view its applications');
  }
  return Application.find({ job: jobId })
    .populate('candidate', 'name email headline location')
    .populate('cv coverLetter', 'title kind fileName originalName')
    .sort({ createdAt: -1 });
}

export async function getApplication(id: string, user: AuthUser) {
  const application = await Application.findById(id)
    .populate('job', 'title location status')
    .populate('candidate', 'name email headline location bio')
    .populate('cv coverLetter', 'title kind fileName originalName');
  if (!application) throw ApiError.notFound('Application not found');

  const isCandidate = application.candidate._id?.toString() === user.id ||
    application.candidate.toString() === user.id;
  const isEmployer = application.employer.toString() === user.id;
  if (!isCandidate && !isEmployer) throw ApiError.forbidden();

  return application;
}

export async function applyToJob(
  jobId: string,
  candidateId: string,
  data: { cv?: string; coverLetter?: string; message?: string }
) {
  const job = await JobPosting.findById(jobId);
  if (!job) throw ApiError.notFound('Job posting not found');
  if (job.status !== 'OPEN') throw ApiError.badRequest('This job is not open for applications');

  const existing = await Application.findOne({ job: jobId, candidate: candidateId });
  if (existing) throw ApiError.conflict('You have already applied to this job');

  return Application.create({
    job: job.id,
    candidate: candidateId,
    employer: job.employer,
    cv: data.cv || undefined,
    coverLetter: data.coverLetter || undefined,
    message: data.message,
    status: 'SUBMITTED',
  });
}

/** Employer updates status; candidate may withdraw (handled via delete). */
export async function updateApplicationStatus(
  id: string,
  employerId: string,
  status: ApplicationStatus
) {
  if (!VALID_STATUSES.includes(status)) throw ApiError.badRequest('Invalid status');
  const application = await Application.findById(id);
  if (!application) throw ApiError.notFound('Application not found');
  if (application.employer.toString() !== employerId) {
    throw ApiError.forbidden('Only the employer can update the application status');
  }
  application.status = status;
  await application.save();

  // Rejecting a candidate withdraws any interview still awaiting their response,
  // so they never see a pending interview for a job they were rejected from.
  if (status === 'REJECTED') {
    await Interview.updateMany(
      { application: application.id, status: 'PENDING' },
      { status: 'CANCELED' }
    );
  }
  return application;
}

export async function deleteApplication(id: string, user: AuthUser) {
  const application = await Application.findById(id);
  if (!application) throw ApiError.notFound('Application not found');
  const isCandidate = application.candidate.toString() === user.id;
  const isEmployer = application.employer.toString() === user.id;
  if (!isCandidate && !isEmployer) throw ApiError.forbidden();
  await application.deleteOne();
}
