import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  contributionListSchema,
  contributionStatusSchema,
  giftCreateSchema,
  giftUpdateSchema,
  idParamSchema,
  messageReadSchema,
} from '../validators/schemas.js';

const router = Router();

// Tudo daqui para baixo exige o token do casal.
router.use(requireAuth);

router.get('/dashboard', AdminController.dashboard);

router.get('/contributions', validate(contributionListSchema), AdminController.listContributions);
router.patch('/contributions/:id', validate(contributionStatusSchema), AdminController.updateContributionStatus);

router.get('/gifts', AdminController.listGifts);
router.post('/gifts', validate(giftCreateSchema), AdminController.createGift);
router.patch('/gifts/:id', validate(giftUpdateSchema), AdminController.updateGift);
router.delete('/gifts/:id', validate(idParamSchema), AdminController.deleteGift);

router.get('/rsvps', AdminController.listRsvps);
router.get('/rsvps/export', AdminController.exportRsvps);

router.get('/messages', AdminController.listMessages);
router.patch('/messages/:id', validate(messageReadSchema), AdminController.markMessageRead);
router.delete('/messages/:id', validate(idParamSchema), AdminController.deleteMessage);

export default router;
