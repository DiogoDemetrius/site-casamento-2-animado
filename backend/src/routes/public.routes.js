import { Router } from 'express';
import { PublicController } from '../controllers/public.controller.js';
import { publicWriteLimiter } from '../middlewares/rateLimiters.js';
import { validate } from '../middlewares/validate.js';
import { contributionSchema, messageSchema, pixChargeSchema, rsvpSchema } from '../validators/schemas.js';

const router = Router();

router.get('/config', PublicController.getConfig);
router.get('/gifts', PublicController.listGifts);
router.post('/pix/charges', publicWriteLimiter, validate(pixChargeSchema), PublicController.createPixCharge);
router.post('/contributions', publicWriteLimiter, validate(contributionSchema), PublicController.registerContribution);
router.post('/rsvps', publicWriteLimiter, validate(rsvpSchema), PublicController.submitRsvp);
router.post('/messages', publicWriteLimiter, validate(messageSchema), PublicController.submitMessage);

export default router;
