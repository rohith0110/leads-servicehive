import { type FilterQuery } from 'mongoose';
import { Lead, type ILead } from '../models/Lead.js';
import { ApiError } from '../utils/ApiError.js';
import {
  SortOrder,
  UserRole,
  type LeadSource,
  type LeadStatus,
  type PaginatedResult,
} from '../types/index.js';
import type {
  CreateLeadInput,
  ListLeadsQuery,
  UpdateLeadInput,
} from '../validators/lead.validator.js';

export interface LeadDTO {
  id: string;
  name: string;
  email: string;
  status: LeadStatus;
  source: LeadSource;
  notes: string;
  owner: string;
  createdAt: Date;
  updatedAt: Date;
}

interface RequestUser {
  id: string;
  role: UserRole;
}

function toDTO(lead: ILead): LeadDTO {
  return {
    id: lead.id as string,
    name: lead.name,
    email: lead.email,
    status: lead.status,
    source: lead.source,
    notes: lead.notes ?? '',
    owner: lead.owner.toString(),
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
  };
}

/**
 * RBAC scope: admins operate on every lead, sales users are
 * restricted to the leads they own.
 */
function ownershipScope(user: RequestUser): FilterQuery<ILead> {
  return user.role === UserRole.ADMIN ? {} : { owner: user.id };
}

export const leadService = {
  async create(user: RequestUser, input: CreateLeadInput): Promise<LeadDTO> {
    const lead = await Lead.create({ ...input, owner: user.id });
    return toDTO(lead);
  },

  async list(
    user: RequestUser,
    query: ListLeadsQuery,
  ): Promise<PaginatedResult<LeadDTO>> {
    const { page, limit, status, source, search, sort } = query;

    const filter: FilterQuery<ILead> = { ...ownershipScope(user) };
    if (status) filter.status = status;
    if (source) filter.source = source;
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(escaped, 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const sortOrder = sort === SortOrder.OLDEST ? 1 : -1;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: sortOrder }).skip(skip).limit(limit),
      Lead.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: items.map(toDTO),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  },

  async getById(user: RequestUser, id: string): Promise<LeadDTO> {
    const lead = await Lead.findOne({ _id: id, ...ownershipScope(user) });
    if (!lead) throw ApiError.notFound('Lead not found');
    return toDTO(lead);
  },

  async update(
    user: RequestUser,
    id: string,
    input: UpdateLeadInput,
  ): Promise<LeadDTO> {
    const lead = await Lead.findOneAndUpdate(
      { _id: id, ...ownershipScope(user) },
      { $set: input },
      { new: true, runValidators: true },
    );
    if (!lead) throw ApiError.notFound('Lead not found');
    return toDTO(lead);
  },

  async remove(user: RequestUser, id: string): Promise<void> {
    const lead = await Lead.findOneAndDelete({ _id: id, ...ownershipScope(user) });
    if (!lead) throw ApiError.notFound('Lead not found');
  },

  /** Returns every lead matching the filters (no pagination) for CSV export. */
  async exportAll(
    user: RequestUser,
    query: Omit<ListLeadsQuery, 'page' | 'limit'>,
  ): Promise<LeadDTO[]> {
    const { status, source, search, sort } = query;
    const filter: FilterQuery<ILead> = { ...ownershipScope(user) };
    if (status) filter.status = status;
    if (source) filter.source = source;
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(escaped, 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    const sortOrder = sort === SortOrder.OLDEST ? 1 : -1;
    const leads = await Lead.find(filter).sort({ createdAt: sortOrder });
    return leads.map(toDTO);
  },
};
