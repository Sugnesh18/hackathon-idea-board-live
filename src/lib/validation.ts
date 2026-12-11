import { z } from 'zod';
import {
  TRACKS,
  SORT_OPTIONS,
  DEPARTMENTS,
  YEARS_OF_STUDY,
  MAX_ROLES_PER_PITCH,
  MAX_SLOTS_PER_ROLE,
  MAX_TAGS,
} from '@/lib/constants';

const httpUrl = z
  .string()
  .trim()
  .max(300)
  .url('Enter a valid URL')
  .refine((u) => /^https?:/i.test(u), 'Must start with http:// or https://');

const optionalUrl = z
  .union([z.literal(''), httpUrl])
  .optional()
  .transform((v) => (v ? v : undefined));

export const roleInputSchema = z.object({
  id: z.string().optional(), // present only when editing an existing role
  title: z.string().trim().min(2, 'Role title is too short').max(60),
  description: z.string().trim().max(200).optional(),
  totalSlots: z.coerce.number().int().min(1).max(MAX_SLOTS_PER_ROLE),
});

export const pitchInputSchema = z.object({
  title: z.string().trim().min(5).max(100),
  hackathonName: z.string().trim().min(2).max(100),
  track: z.enum(TRACKS),
  problemStatement: z
    .string()
    .trim()
    .min(30, 'Describe the problem in at least 30 characters')
    .max(1500),
  proposedSolution: z
    .union([z.literal(''), z.string().trim().max(1500)])
    .optional()
    .transform((v) => (v ? v : undefined)),
  techStack: z
    .array(z.string().trim().min(1).max(24))
    .min(1, 'Add at least one tag')
    .max(MAX_TAGS),
  demoUrl: optionalUrl,
  repoUrl: optionalUrl,
  roles: z
    .array(roleInputSchema)
    .min(1, 'Add at least one open role')
    .max(MAX_ROLES_PER_PITCH),
});

export type PitchInput = z.infer<typeof pitchInputSchema>;

export const updatePitchSchema = pitchInputSchema.extend({
  pitchId: z.string().min(1),
});

export const pitchIdSchema = z.object({ pitchId: z.string().min(1) });

export const upvoteSchema = z.object({
  pitchId: z.string().min(1),
  desired: z.boolean(),
});

export const applySchema = z.object({
  roleSlotId: z.string().min(1),
  message: z
    .string()
    .trim()
    .min(20, 'Tell the lead a bit more (20+ characters)')
    .max(500),
  portfolioUrl: httpUrl,
});

export const decideSchema = z.object({
  applicationId: z.string().min(1),
  decision: z.enum(['ACCEPT', 'REJECT', 'WAITLIST']),
});

export const commentSchema = z.object({
  pitchId: z.string().min(1),
  body: z.string().trim().min(1).max(1000),
  parentId: z.string().optional(),
});

export const feedParamsSchema = z.object({
  q: z.string().trim().max(80).optional(),
  track: z.string().optional(),
  tags: z.string().optional(), // comma separated, AND semantics
  role: z.string().trim().max(60).optional(), // role title contains
  onlyOpen: z.coerce.boolean().optional(),
  sort: z.enum(SORT_OPTIONS).catch('trending').default('trending'),
  cursor: z.string().optional(),
});

export type FeedParams = z.infer<typeof feedParamsSchema>;

export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid college email').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(80),
  email: z.string().trim().email('Enter a valid college email').toLowerCase(),
  college: z.string().trim().min(2, 'College name is too short').max(120),
  department: z.enum(DEPARTMENTS),
  year: z.enum(YEARS_OF_STUDY),
  linkedinUrl: optionalUrl,
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
  githubUrl: optionalUrl,
});
