import { Job } from '../types';

const STORAGE_KEY = 'inkbook_jobs';

export const db = {
  /**
   * Loads all jobs from the persistent storage.
   */
  getAll: (): Job[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      // Ensure we always return an array
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Failed to load database:', error);
      return [];
    }
  },

  /**
   * Saves the current state of jobs to persistent storage.
   */
  save: (jobs: Job[]): void => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch (error) {
      console.error('Failed to save to database:', error);
    }
  }
};