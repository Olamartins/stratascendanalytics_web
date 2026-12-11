import type { EmploymentType, Job, WorkMode } from './types';

export const WORK_MODES: { value: WorkMode; label: string }[] = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
];

export const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
];

export const workModeLabel = (m: WorkMode) => WORK_MODES.find((w) => w.value === m)?.label ?? m;
export const employmentLabel = (t: EmploymentType) => EMPLOYMENT_TYPES.find((e) => e.value === t)?.label ?? t;

/** "Remote", "Hybrid · Port Harcourt", "On-site · Lagos". */
export function whereLabel(job: Pick<Job, 'work_mode' | 'location'>) {
  return [workModeLabel(job.work_mode), job.location].filter(Boolean).join(' · ');
}

/** Lines of a multi-line field, without blanks or leading bullet characters. */
export const lines = (text: string | null) =>
  (text ?? '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-*•]\s*/, '').trim())
    .filter(Boolean);

/** Parse YYYY-MM-DD as a local date (new Date('2026-12-31') would be read as UTC). */
const parseYmd = (ymd: string) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const formatDate = (ymd: string) =>
  parseYmd(ymd).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Whole days from today until the closing date (0 = closes today, negative = closed). */
export function daysLeft(ymd: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((parseYmd(ymd).getTime() - today.getTime()) / 86_400_000);
}

export function closingLabel(ymd: string | null) {
  if (!ymd) return 'Open until filled';
  const n = daysLeft(ymd);
  if (n < 0) return `Closed ${formatDate(ymd)}`;
  if (n === 0) return 'Closes today';
  if (n === 1) return 'Closes tomorrow';
  if (n <= 14) return `Closes in ${n} days`;
  return `Closes ${formatDate(ymd)}`;
}

/** Where the Apply button goes: the application link if set, otherwise an email with the job title as subject. */
export function applyHref(job: Pick<Job, 'title' | 'apply_email' | 'apply_url'>) {
  if (job.apply_url) return /^https?:\/\//i.test(job.apply_url) ? job.apply_url : `https://${job.apply_url}`;
  if (job.apply_email) return `mailto:${job.apply_email}?subject=${encodeURIComponent(`Application: ${job.title}`)}`;
  return null;
}
