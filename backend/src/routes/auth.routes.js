import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { loginLimiter } from '../middlewares/rateLimiters.js';
import { validate } from '../middlewares/validate.js';
import { changePasswordSchema, loginSchema } from '../validators/schemas.js';

const router = Router();

router.post('/login', loginLimiter, validate(loginSchema), AuthController.login);
router.get('/me', requireAuth, AuthController.me);
router.put('/password', requireAuth, validate(changePasswordSchema), AuthController.changePassword);

export default router;
