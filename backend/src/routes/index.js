import { Router } from 'express';
import { HealthController } from '../controllers/health.controller.js';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import docsRoutes from './docs.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

router.get('/health', HealthController.check);
router.use('/docs', docsRoutes);
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/', publicRoutes);

export default router;
