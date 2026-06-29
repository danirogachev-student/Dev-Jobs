import { JobPosting } from '../models/JobPosting';
import { Application } from '../models/Application';
import { Interview } from '../models/Interview';
import { AuthUser } from '../types';

/** Aggregated, role-aware data for the user's dashboard. */
export async function getDashboard(user: AuthUser) {
  if (user.role === 'EMPLOYER') {
    const jobs = await JobPosting.find({ employer: user.id }).sort({ createdAt: -1 });
    const jobIds = jobs.map((j) => j.id);
    // Rejected applications drop off the employer's dashboard.
    const applications = await Application.find({ employer: user.id, status: { $ne: 'REJECTED' } })
      .populate('job', 'title')
      .populate('candidate', 'name email headline')
      .sort({ createdAt: -1 });
    const interviews = await Interview.find({ employer: user.id })
      .populate('candidate', 'name')
      .populate('job', 'title')
      .sort({ scheduledAt: 1 });

    return {
      role: 'EMPLOYER',
      stats: {
        jobs: jobs.length,
        openJobs: jobs.filter((j) => j.status === 'OPEN').length,
        applications: applications.length,
        interviews: interviews.length,
      },
      jobs,
      applications,
      interviews,
      jobIds,
    };
  }

  // CANDIDATE
  const applications = await Application.find({ candidate: user.id })
    .populate({ path: 'job', select: 'title location status company', populate: { path: 'company', select: 'name' } })
    .sort({ createdAt: -1 });
  // Canceled/declined interviews are not "upcoming" for the candidate.
  const interviews = await Interview.find({
    candidate: user.id,
    status: { $nin: ['CANCELED', 'DECLINED'] },
  })
    .populate('job', 'title')
    .sort({ scheduledAt: 1 });

  return {
    role: 'CANDIDATE',
    stats: {
      applications: applications.length,
      accepted: applications.filter((a) => a.status === 'ACCEPTED').length,
      interviews: interviews.length,
    },
    applications,
    interviews,
  };
}
