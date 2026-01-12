export enum JobType {
  SMALL = 'SMALL',
  BIG = 'BIG',
  WHOLE_DAY = 'WHOLE_DAY'
}

export interface Job {
  id: string;
  date: string; // ISO 8601 date string (YYYY-MM-DD)
  type: JobType;
  clientName: string;
  description?: string;
  time?: string;
  phoneNumber?: string;
}

export interface DayStatus {
  points: number;
  hasWholeDay: boolean;
  isFull: boolean;
  jobs: Job[];
}

export type JobPoints = Record<JobType, number>;