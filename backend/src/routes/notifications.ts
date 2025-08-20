import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Aggregate and return dynamic notifications from current data
router.get('/', async (_req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const absentCount = await prisma.worker.count({
      where: {
        attendance: {
          none: { date: today }
        }
      }
    });

    const lowStock = await prisma.inventoryItem.findMany();
    const lowStockItems = lowStock.filter(i => i.stock <= 0 || i.stock < i.minLevel);

    const notifications = [
      ...lowStockItems.slice(0, 5).map(i => ({
        id: `inv-${i.id}`,
        type: i.stock <= 0 ? 'critical' : 'warning',
        title: i.stock <= 0 ? 'Out of Stock' : 'Low Stock Alert',
        message: `${i.name} stock ${i.stock}${i.unit} (min ${i.minLevel}${i.unit})`,
        time: 'just now',
        acknowledged: false,
        module: 'inventory'
      })),
      { id: 'att-abs', type: 'warning', title: 'Attendance Notice', message: `${absentCount} workers absent today`, time: 'today', acknowledged: false, module: 'attendance' },
    ];

    res.json(notifications);
  } catch (e) {
    console.error('Notifications error:', e);
    res.status(500).json({ error: 'Failed to load notifications' });
  }
});

export default router;

