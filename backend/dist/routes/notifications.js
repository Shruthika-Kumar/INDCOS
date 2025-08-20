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
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Aggregate and return dynamic notifications from current data
router.get('/', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const absentCount = yield prisma.worker.count({
            where: {
                attendance: {
                    none: { date: today }
                }
            }
        });
        const lowStock = yield prisma.inventoryItem.findMany();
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
    }
    catch (e) {
        console.error('Notifications error:', e);
        res.status(500).json({ error: 'Failed to load notifications' });
    }
}));
exports.default = router;
