import express from 'express';
import cors from 'cors';
import { authMiddleware } from './middleware/auth';

import attendanceRoutes from './routes/attendance';
import calendarRoutes from './routes/calendar';
import inventoryRoutes from './routes/inventory';
import leafCollectionRoutes from './routes/leafCollection';
import procurementRoutes from './routes/procurement';
import reportsRoutes from './routes/reports';
import workersRoutes from './routes/workers';
import authRoutes from './routes/auth';
import notificationsRoutes from './routes/notifications';

const app = express();

app.use(cors());
app.use(express.json());

// Health check endpoint moved to public routes section

// Public routes (no authentication required)
app.use('/api/auth', authRoutes);
app.use('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Protected routes (authentication required)
app.use('/api/attendance', authMiddleware, attendanceRoutes);
app.use('/api/calendar', authMiddleware, calendarRoutes);
app.use('/api/inventory', authMiddleware, inventoryRoutes);
app.use('/api/leaf-collection', authMiddleware, leafCollectionRoutes);
app.use('/api/procurement', authMiddleware, procurementRoutes);
app.use('/api/reports', authMiddleware, reportsRoutes);
app.use('/api/workers', authMiddleware, workersRoutes);
app.use('/api/notifications', authMiddleware, notificationsRoutes);

export default app;