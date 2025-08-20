"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const json2csv_1 = require("json2csv");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Summary endpoint combining aggregates
router.get('/', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const [attendanceToday, collectionsToday, inventory, poThisMonth] = yield Promise.all([
            prisma.attendance.findMany({ where: { date: today } }),
            prisma.leafCollection.findMany({ where: { collectedAt: { gte: today, lt: tomorrow } } }),
            prisma.inventoryItem.findMany(),
            prisma.purchaseOrder.findMany({ where: { date: { gte: new Date(today.getFullYear(), today.getMonth(), 1) } } })
        ]);
        const present = attendanceToday.length;
        const totalCollection = collectionsToday.reduce((s, c) => s + c.weight, 0);
        // Ensure inventory is an array before filtering
        const inventoryArray = Array.isArray(inventory) ? inventory : [];
        const lowStock = inventoryArray.filter(i => i && (i.stock <= 0 || i.stock < i.minLevel)).length;
        const poValue = poThisMonth.reduce((s, p) => s + (p.value || 0), 0);
        res.json({ present, totalCollection, lowStock, poValue, orders: poThisMonth.length });
    }
    catch (e) {
        console.error('Report summary failed:', e);
        res.status(500).json({ error: 'Failed to load report summary' });
    }
}));
// CSV: Attendance range
router.get('/attendance.csv', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.query;
        const startDate = new Date(start);
        const endDate = new Date(end);
        const items = yield prisma.attendance.findMany({
            where: { date: { gte: startDate, lte: endDate } },
            include: { worker: true },
            orderBy: { date: 'asc' }
        });
        const rows = items.map(a => ({
            date: a.date.toISOString().slice(0, 10),
            workerId: a.workerId,
            name: a.worker.name,
            status: a.status,
            timeIn: a.timeIn ? new Date(a.timeIn).toLocaleTimeString() : '',
            timeOut: a.timeOut ? new Date(a.timeOut).toLocaleTimeString() : ''
        }));
        const parser = new json2csv_1.Parser();
        const csv = parser.parse(rows);
        res.header('Content-Type', 'text/csv');
        res.attachment('attendance.csv');
        res.send(csv);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to export attendance' });
    }
}));
// CSV: Leaf collections range
router.get('/collections.csv', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.query;
        const startDate = new Date(start);
        const endDate = new Date(end);
        const items = yield prisma.leafCollection.findMany({
            where: { collectedAt: { gte: startDate, lte: endDate } },
            include: { worker: true, field: true, batch: true },
            orderBy: { collectedAt: 'asc' }
        });
        const rows = items.map(c => ({
            date: c.collectedAt.toISOString(),
            worker: c.worker.name,
            field: c.field.name,
            batch: c.batch.name,
            weight: c.weight,
            quality: c.quality || ''
        }));
        const parser = new json2csv_1.Parser();
        const csv = parser.parse(rows);
        res.header('Content-Type', 'text/csv');
        res.attachment('collections.csv');
        res.send(csv);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to export collections' });
    }
}));
// CSV: Inventory snapshot
router.get('/inventory.csv', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const items = yield prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } });
        const rows = items.map(i => ({ id: i.id, name: i.name, category: i.category, unit: i.unit, stock: i.stock, minLevel: i.minLevel }));
        const parser = new json2csv_1.Parser();
        const csv = parser.parse(rows);
        res.header('Content-Type', 'text/csv');
        res.attachment('inventory.csv');
        res.send(csv);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to export inventory' });
    }
}));
// CSV: Procurement POs (month)
router.get('/procurement.csv', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const pos = yield prisma.purchaseOrder.findMany({ where: { date: { gte: monthStart } }, include: { vendor: true } });
        const rows = pos.map(p => { var _a; return ({ poNumber: p.poNumber, vendor: (_a = p.vendor) === null || _a === void 0 ? void 0 : _a.name, item: p.itemName, qty: p.quantity, value: p.value, status: p.status, date: p.date.toISOString().slice(0, 10) }); });
        const parser = new json2csv_1.Parser();
        const csv = parser.parse(rows);
        res.header('Content-Type', 'text/csv');
        res.attachment('procurement.csv');
        res.send(csv);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to export procurement' });
    }
}));
exports.default = router;
