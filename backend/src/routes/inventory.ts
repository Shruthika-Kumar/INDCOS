import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { Parser } from 'json2csv';

const router = Router();
const prisma = new PrismaClient();

// GET /api/inventory - list inventory items with low-stock flag
router.get('/', async (_req, res) => {
  try {
    const items = await prisma.inventoryItem.findMany({
      orderBy: { name: 'asc' },
    });
    const withStatus = items.map((i: any) => ({
      ...i,
      status: i.stock <= 0 ? 'critical' : i.stock < i.minLevel ? 'low' : 'adequate',
    }));
    res.json(withStatus);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

// GET /api/inventory/export - export items as CSV
router.get('/export', async (_req, res) => {
  try {
    const items = await prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } });
    const data = items.map((i: any) => ({
      id: i.id,
      name: i.name,
      category: i.category || '',
      unit: i.unit,
      stock: i.stock,
      minLevel: i.minLevel,
      status: i.stock <= 0 ? 'critical' : i.stock < i.minLevel ? 'low' : 'adequate',
      updatedAt: i.updatedAt,
    }));
    const parser = new Parser();
    const csv = parser.parse(data);
    res.header('Content-Type', 'text/csv');
    res.attachment('inventory.csv');
    res.send(csv);
  } catch (error) {
    console.error('Error exporting inventory:', error);
    res.status(500).json({ error: 'Failed to export inventory' });
  }
});

// POST /api/inventory - create new item
router.post('/', async (req, res) => {
  try {
    const { name, category, unit, stock = 0, minLevel = 0 } = req.body;
    if (!name || !unit) return res.status(400).json({ error: 'name and unit are required' });
    const item = await prisma.inventoryItem.create({
      data: { name, category, unit, stock: Number(stock), minLevel: Number(minLevel) },
    });
    res.status(201).json(item);
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// PUT /api/inventory/:id - update item
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, unit, stock, minLevel } = req.body;
    const item = await prisma.inventoryItem.update({
      where: { id: Number(id) },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(category !== undefined ? { category } : {}),
        ...(unit !== undefined ? { unit } : {}),
        ...(stock !== undefined ? { stock: Number(stock) } : {}),
        ...(minLevel !== undefined ? { minLevel: Number(minLevel) } : {}),
      },
    });
    res.json(item);
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// DELETE /api/inventory/:id - delete item
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.inventoryItem.delete({ where: { id: Number(id) } });
    res.json({ message: 'Item deleted' });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// POST /api/inventory/:id/move - record stock movement and adjust stock
router.post('/:id/move', async (req, res) => {
  try {
    const { id } = req.params;
    const { type, quantity, note } = req.body;
    if (!['in', 'out'].includes(type)) return res.status(400).json({ error: 'type must be in|out' });
    const qty = Number(quantity);
    if (!qty || qty <= 0) return res.status(400).json({ error: 'quantity must be > 0' });

    const item = await prisma.inventoryItem.findUnique({ where: { id: Number(id) } });
    if (!item) return res.status(404).json({ error: 'Item not found' });

    const newStock = type === 'in' ? item.stock + qty : item.stock - qty;
    if (newStock < 0) return res.status(400).json({ error: 'Insufficient stock' });

    const result = await prisma.$transaction(async (tx) => {
      const movement = await tx.stockMovement.create({
        data: { itemId: Number(id), type, quantity: qty, note },
      });
      const updated = await tx.inventoryItem.update({
        where: { id: Number(id) },
        data: { stock: newStock },
      });
      return { movement, item: updated };
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Error recording movement:', error);
    res.status(500).json({ error: 'Failed to record movement' });
  }
});

// GET /api/inventory/:id/movements - list movements for an item
router.get('/:id/movements', async (req, res) => {
  try {
    const { id } = req.params;
    const movements = await prisma.stockMovement.findMany({
      where: { itemId: Number(id) },
      orderBy: { createdAt: 'desc' },
    });
    res.json(movements);
  } catch (error) {
    console.error('Error fetching movements:', error);
    res.status(500).json({ error: 'Failed to fetch movements' });
  }
});

export default router;