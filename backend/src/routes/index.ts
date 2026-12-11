import { Router } from 'express';
import healthRouter from './health';
import authRouter from './auth';
import { pagesRouter, productsRouter, resourcesRouter, trainingsRouter } from './resources';
import mediaRouter from './media';
import settingsRouter from './settings';
import ordersRouter from './orders';
import usersRouter from './users';
import miscRouter from './misc';
import testimonialsRouter from './testimonials';
import jobsRouter from './jobs';

const router = Router();

router.use('/api', healthRouter);
router.use('/api', authRouter);
router.use('/api/pages', pagesRouter);
router.use('/api/products', productsRouter);
router.use('/api/resources', resourcesRouter);
router.use('/api/trainings', trainingsRouter);
router.use('/api', ordersRouter); // /api/checkout/*, /api/paystack/webhook, /api/orders/*, /api/downloads/*, /api/admin/*
router.use('/api/media', mediaRouter);
router.use('/api/settings', settingsRouter);
router.use('/api/testimonials', testimonialsRouter);
router.use('/api/jobs', jobsRouter);
router.use('/api/admin/users', usersRouter);
router.use('/api', miscRouter); // /api/search, /api/contact, /api/admin/dashboard, /api/admin/audit-logs, /api/admin/trainings/:id/enrollments

export default router;
