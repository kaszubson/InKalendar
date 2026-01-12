import { Job, JobType, DayStatus } from '../types';
import { JOB_POINTS, MAX_DAILY_POINTS } from '../constants';

export const calculateDayStatus = (jobs: Job[]): DayStatus => {
  let points = 0;
  let hasWholeDay = false;

  jobs.forEach(job => {
    points += JOB_POINTS[job.type];
    if (job.type === JobType.WHOLE_DAY) {
      hasWholeDay = true;
    }
  });

  return {
    points,
    hasWholeDay,
    isFull: points >= MAX_DAILY_POINTS,
    jobs
  };
};

export const canAddJob = (currentJobs: Job[], newJobType: JobType): { allowed: boolean; reason?: string } => {
  const { points, hasWholeDay } = calculateDayStatus(currentJobs);
  const newJobPoints = JOB_POINTS[newJobType];

  if (hasWholeDay) {
    return { allowed: false, reason: "Dzień jest zarezerwowany na sesję całodzienną." };
  }

  if (newJobType === JobType.WHOLE_DAY && points > 0) {
    return { allowed: false, reason: "Nie można dodać sesji całodziennej do częściowo zajętego dnia." };
  }

  if (points + newJobPoints > MAX_DAILY_POINTS) {
    return { allowed: false, reason: `Brak czasu. (wykorzystano ${points}/${MAX_DAILY_POINTS} punktów)` };
  }

  return { allowed: true };
};