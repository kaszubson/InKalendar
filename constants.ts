import { JobType, JobPoints } from './types';

export const JOB_POINTS: JobPoints = {
  [JobType.SMALL]: 1,
  [JobType.BIG]: 2,
  [JobType.WHOLE_DAY]: 4,
};

export const JOB_LABELS: Record<JobType, string> = {
  [JobType.SMALL]: 'Mały tatuaż',
  [JobType.BIG]: 'Duży tatuaż',
  [JobType.WHOLE_DAY]: 'Sesja całodzienna',
};

export const MAX_DAILY_POINTS = 4;

export const MONTH_NAMES = [
  "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
  "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"
];