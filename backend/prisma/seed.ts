import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const workerData = Array.from({ length: 40 }, (_, i) => ({
  name: `Worker ${i + 1}`,
  role: i < 5 ? 'Supervisor' : 'Worker',
  wageRate: 100 + (i % 5) * 10, // Vary wage rate a bit
  email: 'shruthikakumar11@gmail.com',
  phone: `+91 98765${String(i + 1).padStart(5, '0')}`,
  shift: ['morning', 'evening', 'night'][i % 3], // Distribute shifts
  status: 'active',
  joinDate: new Date(2024, 0, 1 + i), // Vary join dates
  performance: 75 + (i % 25), // Vary performance
  leaveBalance: 10 + (i % 10), // Vary leave balance
}));

const fieldData = [
  { name: 'Field A', location: 'North Block', area: 25.5, status: 'active' },
  { name: 'Field B', location: 'South Block', area: 30.2, status: 'active' },
  { name: 'Field C', location: 'East Block', area: 22.8, status: 'active' },
  { name: 'Field D', location: 'West Block', area: 28.0, status: 'active' },
];

const batchData = [
  { name: 'B001', description: 'Morning Batch - High Quality', status: 'active' },
  { name: 'B002', description: 'Afternoon Batch - Standard', status: 'active' },
  { name: 'B003', description: 'Evening Batch - Premium', status: 'active' },
  { name: 'B004', description: 'Special Batch - Organic', status: 'active' },
];

async function main() {
  // Clear existing data
  await prisma.calendarEvent.deleteMany().catch(() => {});
  await prisma.purchaseOrder.deleteMany().catch(() => {});
  await prisma.stockMovement.deleteMany().catch(() => {});
  await prisma.inventoryItem.deleteMany().catch(() => {});
  await prisma.attendance.deleteMany().catch(() => {});
  await prisma.wage.deleteMany().catch(() => {});
  await prisma.leafCollection.deleteMany();
  await prisma.field.deleteMany();
  await prisma.batch.deleteMany();
  await prisma.worker.deleteMany();

  // Create workers
  for (const worker of workerData) {
    await prisma.worker.create({ data: worker });
  }
  console.log('Seeded 40 workers!');

  // Create fields
  for (const field of fieldData) {
    await prisma.field.create({ data: field });
  }
  console.log('Seeded 4 fields!');

  // Create batches
  for (const batch of batchData) {
    await prisma.batch.create({ data: batch });
  }
  console.log('Seeded 4 batches!');

  // Create sample leaf collections for today
  const today = new Date();
  const dbWorkers = await prisma.worker.findMany({ take: 10 }); // Use first 10 workers
  const dbFields = await prisma.field.findMany();
  const dbBatches = await prisma.batch.findMany();

  for (let i = 0; i < 15; i++) {
    const worker = dbWorkers[i % dbWorkers.length];
    const field = dbFields[i % dbFields.length];
    const batch = dbBatches[i % dbBatches.length];
    
    await prisma.leafCollection.create({
      data: {
        workerId: worker.id,
        fieldId: field.id,
        batchId: batch.id,
        weight: 35 + Math.floor(Math.random() * 25), // 35-60 kg
        quality: ['excellent', 'good', 'average'][Math.floor(Math.random() * 3)],
        notes: `Collection from ${field.name}`,
        collectedAt: new Date(today.getTime() - Math.random() * 8 * 60 * 60 * 1000), // Random time today
      }
    });
  }
  console.log('Seeded 15 sample leaf collections!');

  // Create inventory items
  const inventoryItems = [
    { name: 'Green Tea Leaves', category: 'Raw Material', unit: 'kg', stock: 2450, minLevel: 500 },
    { name: 'Fertilizer Type A', category: 'Supplies', unit: 'kg', stock: 45, minLevel: 100 },
    { name: 'Packaging Boxes', category: 'Packaging', unit: 'pieces', stock: 850, minLevel: 200 },
    { name: 'Processing Chemical', category: 'Supplies', unit: 'liters', stock: 15, minLevel: 50 },
    { name: 'Tea Bags', category: 'Packaging', unit: 'pieces', stock: 15000, minLevel: 5000 },
  ];

  for (const item of inventoryItems) {
    await prisma.inventoryItem.create({ data: item });
  }
  console.log('Seeded inventory items!');

  // Vendors
  const vendors = [
    { name: 'Fertilizer Supplies Ltd', category: 'Agricultural', rating: 4.5, deliveryTime: '3-5 days', reliability: 92, contact: '+91 98765 11111', email: 'vendor1@example.com' },
    { name: 'Packaging Solutions', category: 'Packaging', rating: 4.8, deliveryTime: '2-3 days', reliability: 96, contact: '+91 98765 22222', email: 'vendor2@example.com' },
    { name: 'Machine Parts Co', category: 'Machinery', rating: 4.2, deliveryTime: '5-7 days', reliability: 88, contact: '+91 98765 33333', email: 'vendor3@example.com' },
  ];
  for (const v of vendors) await prisma.vendor.create({ data: v });
  console.log('Seeded vendors!');

  // Create sample purchase orders (this month)
  const vendorList = await prisma.vendor.findMany();
  const poSeed = [
    { vendorId: vendorList[0]?.id, itemName: 'Organic Fertilizer', quantity: 500, value: 45000, status: 'pending' },
    { vendorId: vendorList[1]?.id, itemName: 'Tea Boxes', quantity: 1000, value: 25000, status: 'delivered' },
    { vendorId: vendorList[2]?.id, itemName: 'Conveyor Belt', quantity: 2, value: 30000, status: 'shipped' },
  ].filter(p => p.vendorId);
  for (const p of poSeed) {
    const year = new Date().getFullYear();
    const count = await prisma.purchaseOrder.count();
    const poNumber = `PO-${year}-${String(count + 1).padStart(3, '0')}`;
    await prisma.purchaseOrder.create({ data: { ...p, poNumber } as any });
  }
  console.log('Seeded purchase orders!');

  // Create attendance for today for first 10 workers (with time in/out)
  const firstTenWorkers = await prisma.worker.findMany({ take: 10 });
  const todayDateOnly = new Date();
  todayDateOnly.setHours(0, 0, 0, 0);
  for (let i = 0; i < firstTenWorkers.length; i++) {
    const w = firstTenWorkers[i];
    const timeIn = new Date(todayDateOnly.getTime() + (6 + (i % 2)) * 60 * 60 * 1000); // 6-7 AM
    const hoursWorked = 7 + (i % 4); // 7-10 hours
    const timeOut = new Date(timeIn.getTime() + hoursWorked * 60 * 60 * 1000);
    await prisma.attendance.create({
      data: {
        workerId: w.id,
        date: todayDateOnly,
        timeIn,
        timeOut,
        status: 'Present',
      },
    });
  }
  console.log('Seeded attendance for today!');

  // Seed a few calendar events for today and upcoming
  const now = new Date();
  const todayStr = new Date().toISOString().slice(0,10);
  await prisma.calendarEvent.createMany({ data: [
    { title: 'Morning Shift Start', type: 'shift', startsAt: new Date(`${todayStr}T06:00:00.000Z`), location: 'Main Plant' },
    { title: 'Quality Inspection', type: 'inspection', startsAt: new Date(`${todayStr}T10:00:00.000Z`), location: 'Unit 2' },
    { title: 'Wage Disbursement', type: 'wage', startsAt: new Date(`${todayStr}T14:00:00.000Z`) },
    { title: 'Team Meeting', type: 'meeting', startsAt: new Date(new Date().getTime() + 24*60*60*1000) },
  ]});
  console.log('Seeded calendar events!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 