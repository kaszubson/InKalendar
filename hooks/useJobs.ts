import { useState, useEffect, useCallback } from 'react';
import { Job } from '../types';
import { db } from '../services/db';

export const useJobs = () => {
  // Load initial state from the database
  const [jobs, setJobs] = useState<Job[]>(() => db.getAll());

  // Automatically save to database whenever jobs change
  useEffect(() => {
    db.save(jobs);
  }, [jobs]);

  const addJob = useCallback((job: Job) => {
    setJobs(prev => [...prev, job]);
  }, []);

  const editJob = useCallback((updatedJob: Job) => {
    setJobs(prev => prev.map(job => job.id === updatedJob.id ? updatedJob : job));
  }, []);

  const removeJob = useCallback((jobId: string) => {
    setJobs(prev => prev.filter(j => j.id !== jobId));
  }, []);

  const getJobsForDate = useCallback((dateStr: string) => {
    return jobs.filter(j => j.date === dateStr);
  }, [jobs]);

  return {
    jobs,
    addJob,
    editJob,
    removeJob,
    getJobsForDate
  };
};