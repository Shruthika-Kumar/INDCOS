import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
const router = Router();
const prisma = new PrismaClient();

// GET /api/workers - list all workers
router.get('/', async (_req, res) => {
  try {
    const workers = await prisma.worker.findMany();
    res.json(workers);
  } catch (error) {
    console.error('Error fetching workers:', error);
    res.status(500).json({ error: 'Failed to fetch workers' });
  }
});

// POST /api/workers - create a new worker
router.post('/', async (req, res) => {
  try {
    const { name, role, wageRate, email, phone, shift, status, joinDate, performance, leaveBalance } = req.body;
    
    const worker = await prisma.worker.create({
      data: {
        name,
        role: role || 'Worker',
        wageRate: wageRate || 100,
        email,
        phone,
        shift,
        status: status || 'active',
        joinDate: joinDate ? new Date(joinDate) : new Date(),
        performance: performance || 85,
        leaveBalance: leaveBalance || 12
      }
    });
    
    console.log('Worker created:', worker);
    res.status(201).json(worker);
  } catch (error) {
    console.error('Error creating worker:', error);
    res.status(500).json({ error: 'Failed to create worker' });
  }
});

// PUT /api/workers/:id - update a worker
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Convert date strings to Date objects if present
    if (updateData.joinDate) {
      updateData.joinDate = new Date(updateData.joinDate);
    }
    
    const worker = await prisma.worker.update({
      where: { id: parseInt(id) },
      data: updateData
    });
    
    console.log('Worker updated:', worker);
    res.json(worker);
  } catch (error) {
    console.error('Error updating worker:', error);
    res.status(500).json({ error: 'Failed to update worker' });
  }
});

// DELETE /api/workers/:id - delete a worker
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.worker.delete({
      where: { id: parseInt(id) }
    });
    
    console.log('Worker deleted:', id);
    res.json({ message: 'Worker deleted successfully' });
  } catch (error) {
    console.error('Error deleting worker:', error);
    res.status(500).json({ error: 'Failed to delete worker' });
  }
});

export default router; 