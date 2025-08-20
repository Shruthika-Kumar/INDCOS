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
// GET /api/inventory - list inventory items with low-stock flag
router.get('/', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const items = yield prisma.inventoryItem.findMany({
            orderBy: { name: 'asc' },
        });
        const withStatus = items.map((i) => (Object.assign(Object.assign({}, i), { status: i.stock <= 0 ? 'critical' : i.stock < i.minLevel ? 'low' : 'adequate' })));
        res.json(withStatus);
    }
    catch (error) {
        console.error('Error fetching inventory:', error);
        res.status(500).json({ error: 'Failed to fetch inventory' });
    }
}));
// GET /api/inventory/export - export items as CSV
router.get('/export', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const items = yield prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } });
        const data = items.map((i) => ({
            id: i.id,
            name: i.name,
            category: i.category || '',
            unit: i.unit,
            stock: i.stock,
            minLevel: i.minLevel,
            status: i.stock <= 0 ? 'critical' : i.stock < i.minLevel ? 'low' : 'adequate',
            updatedAt: i.updatedAt,
        }));
        const parser = new json2csv_1.Parser();
        const csv = parser.parse(data);
        res.header('Content-Type', 'text/csv');
        res.attachment('inventory.csv');
        res.send(csv);
    }
    catch (error) {
        console.error('Error exporting inventory:', error);
        res.status(500).json({ error: 'Failed to export inventory' });
    }
}));
// POST /api/inventory - create new item
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, category, unit, stock = 0, minLevel = 0 } = req.body;
        if (!name || !unit)
            return res.status(400).json({ error: 'name and unit are required' });
        const item = yield prisma.inventoryItem.create({
            data: { name, category, unit, stock: Number(stock), minLevel: Number(minLevel) },
        });
        res.status(201).json(item);
    }
    catch (error) {
        console.error('Error creating item:', error);
        res.status(500).json({ error: 'Failed to create item' });
    }
}));
// PUT /api/inventory/:id - update item
router.put('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { name, category, unit, stock, minLevel } = req.body;
        const item = yield prisma.inventoryItem.update({
            where: { id: Number(id) },
            data: Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, (name !== undefined ? { name } : {})), (category !== undefined ? { category } : {})), (unit !== undefined ? { unit } : {})), (stock !== undefined ? { stock: Number(stock) } : {})), (minLevel !== undefined ? { minLevel: Number(minLevel) } : {})),
        });
        res.json(item);
    }
    catch (error) {
        console.error('Error updating item:', error);
        res.status(500).json({ error: 'Failed to update item' });
    }
}));
// DELETE /api/inventory/:id - delete item
router.delete('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.inventoryItem.delete({ where: { id: Number(id) } });
        res.json({ message: 'Item deleted' });
    }
    catch (error) {
        console.error('Error deleting item:', error);
        res.status(500).json({ error: 'Failed to delete item' });
    }
}));
// POST /api/inventory/:id/move - record stock movement and adjust stock
router.post('/:id/move', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { type, quantity, note } = req.body;
        if (!['in', 'out'].includes(type))
            return res.status(400).json({ error: 'type must be in|out' });
        const qty = Number(quantity);
        if (!qty || qty <= 0)
            return res.status(400).json({ error: 'quantity must be > 0' });
        const item = yield prisma.inventoryItem.findUnique({ where: { id: Number(id) } });
        if (!item)
            return res.status(404).json({ error: 'Item not found' });
        const newStock = type === 'in' ? item.stock + qty : item.stock - qty;
        if (newStock < 0)
            return res.status(400).json({ error: 'Insufficient stock' });
        const result = yield prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const movement = yield tx.stockMovement.create({
                data: { itemId: Number(id), type, quantity: qty, note },
            });
            const updated = yield tx.inventoryItem.update({
                where: { id: Number(id) },
                data: { stock: newStock },
            });
            return { movement, item: updated };
        }));
        res.status(201).json(result);
    }
    catch (error) {
        console.error('Error recording movement:', error);
        res.status(500).json({ error: 'Failed to record movement' });
    }
}));
// GET /api/inventory/:id/movements - list movements for an item
router.get('/:id/movements', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const movements = yield prisma.stockMovement.findMany({
            where: { itemId: Number(id) },
            orderBy: { createdAt: 'desc' },
        });
        res.json(movements);
    }
    catch (error) {
        console.error('Error fetching movements:', error);
        res.status(500).json({ error: 'Failed to fetch movements' });
    }
}));
exports.default = router;
