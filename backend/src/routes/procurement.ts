import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import nodemailer from 'nodemailer';

const router = Router();
const prisma = new PrismaClient();

// List vendors
router.get('/vendors', async (_req, res) => {
  try {
    const vendors = await prisma.vendor.findMany({ orderBy: { name: 'asc' } });
    res.json(vendors);
  } catch (e) {
    res.status(500).json({ error: 'Failed to load vendors' });
  }
});

// Create vendor
router.post('/vendors', async (req, res) => {
  try {
    const vendor = await prisma.vendor.create({ data: req.body });
    res.status(201).json(vendor);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create vendor' });
  }
});

// Contact vendor via email
router.post('/vendors/:id/contact', async (req, res) => {
  try {
    const { id } = req.params;
    const vendor = await prisma.vendor.findUnique({ where: { id: Number(id) } });
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
    if (!vendor.email || !process.env.EMAIL_HOST) {
      return res.status(200).json({ message: 'Contact simulated (no email configured)' });
    }
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT || 587),
      auth: process.env.EMAIL_USER ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } : undefined,
    } as any);
    await transporter.sendMail({
      from: `Procurement <${process.env.EMAIL_USER || 'noreply@example.com'}>`,
      to: vendor.email,
      subject: 'Vendor Contact',
      text: `Hello ${vendor.name},\n\nWe would like to discuss procurement needs.\n\nRegards,\nIndco`,
    });
    res.json({ message: 'Vendor contacted' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to contact vendor' });
  }
});

// List POs
router.get('/po', async (_req, res) => {
  try {
    const pos = await prisma.purchaseOrder.findMany({ include: { vendor: true }, orderBy: { date: 'desc' } });
    res.json(pos);
  } catch (e) {
    res.status(500).json({ error: 'Failed to load purchase orders' });
  }
});

// Create PO (and optionally email vendor)
router.post('/po', async (req, res) => {
  try {
    const { vendorId, itemName, quantity, value, status = 'pending' } = req.body;
    // Generate PO number: PO-YYYY-XXX
    const year = new Date().getFullYear();
    const count = await prisma.purchaseOrder.count();
    const poNumber = `PO-${year}-${String(count + 1).padStart(3, '0')}`;

    const po = await prisma.purchaseOrder.create({
      data: { poNumber, vendorId: Number(vendorId), itemName, quantity: Number(quantity), value: Number(value || 0), status },
      include: { vendor: true },
    });

    // Send email if vendor has email configured
    if (po.vendor?.email && process.env.EMAIL_HOST) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.EMAIL_HOST,
          port: Number(process.env.EMAIL_PORT || 587),
          auth: process.env.EMAIL_USER ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } : undefined,
        } as any);
        await transporter.sendMail({
          from: `Procurement <${process.env.EMAIL_USER || 'noreply@example.com'}>`,
          to: po.vendor.email,
          subject: `Purchase Order ${po.poNumber}`,
          text: `Dear ${po.vendor.name},\n\nPlease find the PO ${po.poNumber} for ${po.quantity} x ${po.itemName}.\nValue: ₹${po.value}.\n\nRegards,\nIndco`,
        });
      } catch (err) {
        console.warn('Email sending failed (continuing):', err);
      }
    }

    res.status(201).json(po);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create purchase order' });
  }
});

// Update PO
router.put('/po/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const po = await prisma.purchaseOrder.update({ where: { id: Number(id) }, data: req.body, include: { vendor: true } });
    res.json(po);
  } catch (e) {
    res.status(500).json({ error: 'Failed to update purchase order' });
  }
});

// Delete PO
router.delete('/po/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.purchaseOrder.delete({ where: { id: Number(id) } });
    res.json({ message: 'PO deleted' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete purchase order' });
  }
});

// Budget endpoints
router.get('/budget', async (_req, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    // Ensure budget line exists
    let budget = await prisma.budgetLine.findFirst({ where: { month: monthStart } });
    if (!budget) {
      budget = await prisma.budgetLine.create({ data: { month: monthStart, allocated: 250000, spent: 0, category: 'Procurement' } });
    }
    // Calculate spent from POs of month
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const pos = await prisma.purchaseOrder.findMany({ where: { date: { gte: monthStart, lte: monthEnd } } });
    const spent = pos.reduce((s, p) => s + (p.value || 0), 0);
    const result = { allocated: budget.allocated, spent, remaining: Math.max(0, budget.allocated - spent), orders: pos.length };
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: 'Failed to load budget' });
  }
});

// Export budget report CSV
router.get('/budget/export', async (_req, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const pos = await prisma.purchaseOrder.findMany({ where: { date: { gte: monthStart } }, include: { vendor: true }, orderBy: { date: 'desc' } });
    const rows = pos.map((p) => ({ poNumber: p.poNumber, vendor: p.vendor?.name, item: p.itemName, quantity: p.quantity, value: p.value, status: p.status, date: p.date.toISOString().slice(0, 10) }));
    const { Parser } = await import('json2csv');
    const parser = new Parser();
    const csv = parser.parse(rows);
    res.header('Content-Type', 'text/csv');
    res.attachment('budget_report.csv');
    res.send(csv);
  } catch (e) {
    res.status(500).json({ error: 'Failed to export budget report' });
  }
});

export default router; 