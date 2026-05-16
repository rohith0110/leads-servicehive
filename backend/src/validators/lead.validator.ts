import { z } from 'zod';
import { LeadSource, LeadStatus, SortOrder } from '../types/index.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createLeadSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
    email: z.string().trim().toLowerCase().email('A valid email is required'),
    status: z.nativeEnum(LeadStatus).optional(),
    source: z.nativeEnum(LeadSource, {
      errorMap: () => ({ message: 'Source is required' }),
    }),
    notes: z.string().trim().max(1000).optional(),
  }),
});

export const updateLeadSchema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      email: z.string().trim().toLowerCase().email().optional(),
      status: z.nativeEnum(LeadStatus).optional(),
      source: z.nativeEnum(LeadSource).optional(),
      notes: z.string().trim().max(1000).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required to update',
    }),
});

export const idParamSchema = z.object({
  params: z.object({ id: objectId }),
});

export const listLeadsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    status: z.nativeEnum(LeadStatus).optional(),
    source: z.nativeEnum(LeadSource).optional(),
    search: z.string().trim().max(120).optional(),
    sort: z.nativeEnum(SortOrder).default(SortOrder.LATEST),
  }),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>['body'];
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>['body'];
export type ListLeadsQuery = z.infer<typeof listLeadsSchema>['query'];
