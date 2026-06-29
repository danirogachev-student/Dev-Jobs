import { Interview, InterviewMode, InterviewOutcome } from '../models/Interview';
import { Application } from '../models/Application';
import { AuthUser } from '../types';
import { ApiError } from '../utils/ApiError';

interface ScheduleInput {
  applicationId: string;
  scheduledAt: string;
  durationMinutes?: number;
  mode: InterviewMode;
  location?: string;
  videoLink?: string;
  notes?: string;
}

export async function listInterviews(user: AuthUser) {
  const query = user.role === 'EMPLOYER' ? { employer: user.id } : { candidate: user.id };
  return Interview.find(query)
    .populate('job', 'title')
    .populate('candidate', 'name email')
    .populate('application', 'status')
    .sort({ scheduledAt: 1 });
}

export async function listApplicationInterviews(applicationId: string, user: AuthUser) {
  const application = await Application.findById(applicationId);
  if (!application) throw ApiError.notFound('Application not found');
  const isParty =
    application.candidate.toString() === user.id || application.employer.toString() === user.id;
  if (!isParty) throw ApiError.forbidden();
  return Interview.find({ application: applicationId }).sort({ scheduledAt: 1 });
}

export async function getInterview(id: string, user: AuthUser) {
  const interview = await Interview.findById(id)
    .populate('job', 'title')
    .populate('candidate', 'name email');
  if (!interview) throw ApiError.notFound('Interview not found');
  const isParty =
    interview.candidate._id?.toString() === user.id ||
    interview.candidate.toString() === user.id ||
    interview.employer.toString() === user.id;
  if (!isParty) throw ApiError.forbidden();
  return interview;
}

/** Employer schedules an interview for one of their applications. */
export async function scheduleInterview(employerId: string, input: ScheduleInput) {
  const application = await Application.findById(input.applicationId);
  if (!application) throw ApiError.notFound('Application not found');
  if (application.employer.toString() !== employerId) {
    throw ApiError.forbidden('Only the owning employer can schedule an interview');
  }
  if (!input.scheduledAt) throw ApiError.badRequest('scheduledAt is required');

  const when = new Date(input.scheduledAt);
  if (Number.isNaN(when.getTime())) throw ApiError.badRequest('scheduledAt is invalid');
  if (when.getTime() <= Date.now()) throw ApiError.badRequest('scheduledAt must be in the future');

  if (input.mode !== 'ONSITE' && input.mode !== 'VIDEO') {
    throw ApiError.badRequest('mode must be ONSITE or VIDEO');
  }

  return Interview.create({
    application: application.id,
    job: application.job,
    candidate: application.candidate,
    employer: employerId,
    scheduledAt: when,
    durationMinutes: input.durationMinutes || 60,
    mode: input.mode,
    location: input.mode === 'ONSITE' ? input.location : undefined,
    videoLink: input.mode === 'VIDEO' ? input.videoLink : undefined,
    notes: input.notes,
    status: 'PENDING',
    outcome: 'PENDING',
  });
}

/** Candidate accepts or declines a proposed interview. */
export async function respondToInterview(id: string, candidateId: string, accept: boolean) {
  const interview = await Interview.findById(id);
  if (!interview) throw ApiError.notFound('Interview not found');
  if (interview.candidate.toString() !== candidateId) {
    throw ApiError.forbidden('Only the candidate can respond to this interview');
  }
  if (interview.status !== 'PENDING') {
    throw ApiError.badRequest('Only a pending interview can be accepted or declined');
  }
  interview.status = accept ? 'ACCEPTED' : 'DECLINED';
  await interview.save();
  return interview;
}

/** Employer cancels, completes, or records an outcome. */
export async function updateInterviewByEmployer(
  id: string,
  employerId: string,
  data: { status?: 'COMPLETED' | 'CANCELED'; outcome?: InterviewOutcome; notes?: string }
) {
  const interview = await Interview.findById(id);
  if (!interview) throw ApiError.notFound('Interview not found');
  if (interview.employer.toString() !== employerId) {
    throw ApiError.forbidden('Only the owning employer can update this interview');
  }

  if (data.status) {
    if (data.status !== 'COMPLETED' && data.status !== 'CANCELED') {
      throw ApiError.badRequest('status must be COMPLETED or CANCELED');
    }
    interview.status = data.status;
  }

  if (data.outcome) {
    if (interview.status !== 'COMPLETED') {
      throw ApiError.badRequest('Outcome can only be set on a completed interview');
    }
    interview.outcome = data.outcome;
  }

  if (data.notes !== undefined) interview.notes = data.notes;

  await interview.save();
  return interview;
}

export async function cancelInterview(id: string, employerId: string) {
  const interview = await Interview.findById(id);
  if (!interview) throw ApiError.notFound('Interview not found');
  if (interview.employer.toString() !== employerId) {
    throw ApiError.forbidden('Only the owning employer can cancel this interview');
  }
  interview.status = 'CANCELED';
  await interview.save();
  return interview;
}
