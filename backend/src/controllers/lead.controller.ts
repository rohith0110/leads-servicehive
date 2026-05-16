import type { Request, Response } from 'express';
import { leadService } from '../services/lead.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { leadsToCsv } from '../utils/csv.js';
import type { ListLeadsQuery } from '../validators/lead.validator.js';

function requireUser(req: Request): { id: string; role: 'admin' | 'sales' } {
  if (!req.user) throw ApiError.unauthorized();
  return req.user;
}

export const leadController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    const lead = await leadService.create(requireUser(req), req.body);
    sendSuccess(res, 201, 'Lead created successfully', { lead });
  }),

  list: asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as ListLeadsQuery;
    const result = await leadService.list(requireUser(req), query);
    sendSuccess(res, 200, 'Leads fetched successfully', result);
  }),

  getOne: asyncHandler(async (req: Request, res: Response) => {
    const lead = await leadService.getById(requireUser(req), req.params.id);
    sendSuccess(res, 200, 'Lead fetched successfully', { lead });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const lead = await leadService.update(requireUser(req), req.params.id, req.body);
    sendSuccess(res, 200, 'Lead updated successfully', { lead });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await leadService.remove(requireUser(req), req.params.id);
    sendSuccess(res, 200, 'Lead deleted successfully', { id: req.params.id });
  }),

  exportCsv: asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as ListLeadsQuery;
    const leads = await leadService.exportAll(requireUser(req), query);
    const csv = leadsToCsv(leads);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    );
    res.status(200).send(csv);
  }),
};
