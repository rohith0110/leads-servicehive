/**
 * Shared domain & API types for the GigFlow backend.
 * Keeping enums and contracts in one place keeps the API self-consistent.
 */

export const UserRole = {
  ADMIN: 'admin',
  SALES: 'sales',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const LeadStatus = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  QUALIFIED: 'Qualified',
  LOST: 'Lost',
} as const;
export type LeadStatus = (typeof LeadStatus)[keyof typeof LeadStatus];

export const LeadSource = {
  WEBSITE: 'Website',
  INSTAGRAM: 'Instagram',
  REFERRAL: 'Referral',
} as const;
export type LeadSource = (typeof LeadSource)[keyof typeof LeadSource];

export const SortOrder = {
  LATEST: 'latest',
  OLDEST: 'oldest',
} as const;
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];

export interface JwtPayload {
  sub: string;
  role: UserRole;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Standard success envelope returned by every endpoint. */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

/** Standard error envelope returned by the centralized error handler. */
export interface ApiErrorBody {
  success: false;
  message: string;
  errors?: Record<string, string[]> | null;
}
