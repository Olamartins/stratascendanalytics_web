import { useEffect, useState } from 'react';
import { fetchJobs } from './catalog';
import type { Job } from './types';

/** Open vacancies: undefined while loading, null if they could not be loaded. */
export function useJobs() {
  const [jobs, setJobs] = useState<Job[] | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    fetchJobs().then((j) => live && setJobs(j));
    return () => {
      live = false;
    };
  }, []);
  return jobs;
}
