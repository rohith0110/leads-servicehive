import { Router } from 'express';
import { leadController } from '../controllers/lead.controller.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { UserRole } from '../types/index.js';
import {
  createLeadSchema,
  idParamSchema,
  listLeadsSchema,
  updateLeadSchema,
} from '../validators/lead.validator.js';

const router = Router();

// Every lead route requires a valid session.
router.use(authenticate);

router.get('/export', validate(listLeadsSchema), leadController.exportCsv);

router
  .route('/')
  .get(validate(listLeadsSchema), leadController.list)
  .post(validate(createLeadSchema), leadController.create);

router
  .route('/:id')
  .get(validate(idParamSchema), leadController.getOne)
  .patch(validate(updateLeadSchema), leadController.update)
  // Deleting a lead is an Admin-only action (Role-Based Access Control).
  .delete(authorize(UserRole.ADMIN), validate(idParamSchema), leadController.remove);

export default router;
