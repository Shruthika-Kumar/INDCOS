import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { Parser } from 'json2csv';

const router = Router();
const prisma = new PrismaClient();

// GET /api/leaf-collection - get all collections with filters
router.get('/', async (req, res) => {
  try {
    const { date, fieldId, batchId, workerId } = req.query;
    
    const where: any = {};
    
    if (date) {
      where.collectedAt = {
        gte: new Date(date as string + 'T00:00:00.000Z'),
        lt: new Date(date as string + 'T23:59:59.999Z'),
      };
    }
    
    if (fieldId) where.fieldId = parseInt(fieldId as string);
    if (batchId) where.batchId = parseInt(batchId as string);
    if (workerId) where.workerId = parseInt(workerId as string);

    const collections = await prisma.leafCollection.findMany({
      where,
      include: {
        worker: true,
        field: true,
        batch: true,
      },
      orderBy: { collectedAt: 'desc' },
    });

    res.json(collections);
  } catch (error) {
    console.error('Error fetching collections:', error);
    res.status(500).json({ error: 'Failed to fetch collections' });
  }
});

// GET /api/leaf-collection/today - get today's collections
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const collections = await prisma.leafCollection.findMany({
      where: {
        collectedAt: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        worker: true,
        field: true,
        batch: true,
      },
      orderBy: { collectedAt: 'desc' },
    });

    res.json(collections);
  } catch (error) {
    console.error('Error fetching today\'s collections:', error);
    res.status(500).json({ error: 'Failed to fetch today\'s collections' });
  }
});

// GET /api/leaf-collection/stats - get collection statistics
router.get('/stats', async (req, res) => {
  try {
    const { start, end } = req.query;
    
    const startDate = start ? new Date(start as string) : new Date();
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = end ? new Date(end as string) : new Date();
    endDate.setHours(23, 59, 59, 999);

    const collections = await prisma.leafCollection.findMany({
      where: {
        collectedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        worker: true,
        field: true,
        batch: true,
      },
    });

    // Calculate statistics
    const totalWeight = collections.reduce((sum, c) => sum + c.weight, 0);
    const totalCollections = collections.length;
    const avgWeight = totalCollections > 0 ? totalWeight / totalCollections : 0;
    
    // Field-wise statistics
    const fieldStats = collections.reduce((acc, c) => {
      const fieldName = c.field.name;
      if (!acc[fieldName]) {
        acc[fieldName] = { total: 0, count: 0, workers: new Set() };
      }
      acc[fieldName].total += c.weight;
      acc[fieldName].count += 1;
      acc[fieldName].workers.add(c.worker.name);
      return acc;
    }, {} as any);

    // Convert Set to count for each field
    Object.keys(fieldStats).forEach(field => {
      fieldStats[field].workers = fieldStats[field].workers.size;
      fieldStats[field].avgPerWorker = fieldStats[field].count > 0 
        ? fieldStats[field].total / fieldStats[field].count 
        : 0;
    });

    // Quality distribution
    const qualityStats = collections.reduce((acc, c) => {
      const quality = c.quality || 'unknown';
      acc[quality] = (acc[quality] || 0) + 1;
      return acc;
    }, {} as any);

    res.json({
      totalWeight,
      totalCollections,
      avgWeight,
      fieldStats,
      qualityStats,
    });
  } catch (error) {
    console.error('Error fetching collection stats:', error);
    res.status(500).json({ error: 'Failed to fetch collection stats' });
  }
});

// POST /api/leaf-collection - add new collection
router.post('/', async (req, res) => {
  try {
    const { workerId, fieldId, batchId, weight, quality, notes } = req.body;

    if (!workerId || !fieldId || !batchId || !weight) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const collection = await prisma.leafCollection.create({
      data: {
        workerId: parseInt(workerId),
        fieldId: parseInt(fieldId),
        batchId: parseInt(batchId),
        weight: parseFloat(weight),
        quality,
        notes,
        collectedAt: new Date(),
      },
      include: {
        worker: true,
        field: true,
        batch: true,
      },
    });

    console.log('Collection created:', collection);
    res.status(201).json(collection);
  } catch (error) {
    console.error('Error creating collection:', error);
    res.status(500).json({ error: 'Failed to create collection' });
  }
});

// PUT /api/leaf-collection/:id - update collection
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Convert numeric fields
    if (updateData.weight) updateData.weight = parseFloat(updateData.weight);
    if (updateData.workerId) updateData.workerId = parseInt(updateData.workerId);
    if (updateData.fieldId) updateData.fieldId = parseInt(updateData.fieldId);
    if (updateData.batchId) updateData.batchId = parseInt(updateData.batchId);

    const collection = await prisma.leafCollection.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        worker: true,
        field: true,
        batch: true,
      },
    });

    console.log('Collection updated:', collection);
    res.json(collection);
  } catch (error) {
    console.error('Error updating collection:', error);
    res.status(500).json({ error: 'Failed to update collection' });
  }
});

// DELETE /api/leaf-collection/:id - delete collection
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.leafCollection.delete({
      where: { id: parseInt(id) },
    });

    console.log('Collection deleted:', id);
    res.json({ message: 'Collection deleted successfully' });
  } catch (error) {
    console.error('Error deleting collection:', error);
    res.status(500).json({ error: 'Failed to delete collection' });
  }
});

// GET /api/leaf-collection/fields - get all fields
router.get('/fields', async (req, res) => {
  try {
    const fields = await prisma.field.findMany({
      where: { status: 'active' },
      orderBy: { name: 'asc' },
    });
    res.json(fields);
  } catch (error) {
    console.error('Error fetching fields:', error);
    res.status(500).json({ error: 'Failed to fetch fields' });
  }
});

// GET /api/leaf-collection/batches - get all batches
router.get('/batches', async (req, res) => {
  try {
    const batches = await prisma.batch.findMany({
      where: { status: 'active' },
      orderBy: { name: 'asc' },
    });
    res.json(batches);
  } catch (error) {
    console.error('Error fetching batches:', error);
    res.status(500).json({ error: 'Failed to fetch batches' });
  }
});

// GET /api/leaf-collection/export - export collections as CSV
router.get('/export', async (req, res) => {
  try {
    const { start, end } = req.query;
    
    const startDate = start ? new Date(start as string) : new Date();
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = end ? new Date(end as string) : new Date();
    endDate.setHours(23, 59, 59, 999);

    const collections = await prisma.leafCollection.findMany({
      where: {
        collectedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        worker: true,
        field: true,
        batch: true,
      },
      orderBy: { collectedAt: 'desc' },
    });

    const data = collections.map((c: any) => ({
      id: c.id,
      workerName: c.worker.name,
      workerId: c.workerId,
      fieldName: c.field.name,
      batchName: c.batch.name,
      weight: c.weight,
      quality: c.quality || 'unknown',
      notes: c.notes || '',
      collectedAt: c.collectedAt.toISOString(),
    }));

    const parser = new Parser();
    const csv = parser.parse(data);
    
    res.header('Content-Type', 'text/csv');
    res.attachment('leaf_collections.csv');
    res.send(csv);
  } catch (error) {
    console.error('Error exporting collections:', error);
    res.status(500).json({ error: 'Failed to export collections' });
  }
});

export default router; 