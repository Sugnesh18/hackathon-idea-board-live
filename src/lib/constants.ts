export const PITCH_STATUS = ['OPEN', 'FULL', 'CLOSED'] as const;
export const ROLE_STATUS = ['OPEN', 'FULL'] as const;
export const APPLICATION_STATUS = [
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'WAITLISTED',
  'WITHDRAWN',
] as const;
export const SORT_OPTIONS = ['trending', 'newest', 'needs-teammates'] as const;
export const TRACKS = [
  'AI/ML',
  'Web',
  'Mobile',
  'IoT/Embedded',
  'FinTech',
  'HealthTech',
  'Sustainability',
  'Open Innovation',
] as const;
export const DEPARTMENTS = [
  'EEE',
  'ECE',
  'CSE',
  'IT',
  'Mech',
  'Civil',
  'AI&DS',
  'Other',
] as const;
export const YEARS_OF_STUDY = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
] as const;

export const PAGE_SIZE = 12;
export const MAX_ROLES_PER_PITCH = 8;
export const MAX_SLOTS_PER_ROLE = 10;
export const MAX_TAGS = 8;

export type PitchStatus = (typeof PITCH_STATUS)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUS)[number];
export type SortOption = (typeof SORT_OPTIONS)[number];
export type Track = (typeof TRACKS)[number];
export type Department = (typeof DEPARTMENTS)[number];
export type YearOfStudy = (typeof YEARS_OF_STUDY)[number];
