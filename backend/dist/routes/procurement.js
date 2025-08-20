"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const nodemailer_1 = __importDefault(require("nodemailer"));
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// List vendors
router.get('/vendors', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const vendors = yield prisma.vendor.findMany({ orderBy: { name: 'asc' } });
        res.json(vendors);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to load vendors' });
    }
}));
// Create vendor
router.post('/vendors', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const vendor = yield prisma.vendor.create({ data: req.body });
        res.status(201).json(vendor);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to create vendor' });
    }
}));
// Contact vendor via email
router.post('/vendors/:id/contact', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const vendor = yield prisma.vendor.findUnique({ where: { id: Number(id) } });
        if (!vendor)
            return res.status(404).json({ error: 'Vendor not found' });
        if (!vendor.email || !process.env.EMAIL_HOST) {
            return res.status(200).json({ message: 'Contact simulated (no email configured)' });
        }
        const transporter = nodemailer_1.default.createTransport({
            host: process.env.EMAIL_HOST,
            port: Number(process.env.EMAIL_PORT || 587),
            auth: process.env.EMAIL_USER ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } : undefined,
        });
        yield transporter.sendMail({
            from: `Procurement <${process.env.EMAIL_USER || 'noreply@example.com'}>`,
            to: vendor.email,
            subject: 'Vendor Contact',
            text: `Hello ${vendor.name},\n\nWe would like to discuss procurement needs.\n\nRegards,\nIndco`,
        });
        res.json({ message: 'Vendor contacted' });
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to contact vendor' });
    }
}));
// List POs
router.get('/po', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const pos = yield prisma.purchaseOrder.findMany({ include: { vendor: true }, orderBy: { date: 'desc' } });
        res.json(pos);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to load purchase orders' });
    }
}));
// Create PO (and optionally email vendor)
router.post('/po', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { vendorId, itemName, quantity, value, status = 'pending' } = req.body;
        // Generate PO number: PO-YYYY-XXX
        const year = new Date().getFullYear();
        const count = yield prisma.purchaseOrder.count();
        const poNumber = `PO-${year}-${String(count + 1).padStart(3, '0')}`;
        const po = yield prisma.purchaseOrder.create({
            data: { poNumber, vendorId: Number(vendorId), itemName, quantity: Number(quantity), value: Number(value || 0), status },
            include: { vendor: true },
        });
        // Send email if vendor has email configured
        if (((_a = po.vendor) === null || _a === void 0 ? void 0 : _a.email) && process.env.EMAIL_HOST) {
            try {
                const transporter = nodemailer_1.default.createTransport({
                    host: process.env.EMAIL_HOST,
                    port: Number(process.env.EMAIL_PORT || 587),
                    auth: process.env.EMAIL_USER ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } : undefined,
                });
                yield transporter.sendMail({
                    from: `Procurement <${process.env.EMAIL_USER || 'noreply@example.com'}>`,
                    to: po.vendor.email,
                    subject: `Purchase Order ${po.poNumber}`,
                    text: `Dear ${po.vendor.name},\n\nPlease find the PO ${po.poNumber} for ${po.quantity} x ${po.itemName}.\nValue: ₹${po.value}.\n\nRegards,\nIndco`,
                });
            }
            catch (err) {
                console.warn('Email sending failed (continuing):', err);
            }
        }
        res.status(201).json(po);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to create purchase order' });
    }
}));
// Update PO
router.put('/po/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const po = yield prisma.purchaseOrder.update({ where: { id: Number(id) }, data: req.body, include: { vendor: true } });
        res.json(po);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to update purchase order' });
    }
}));
// Delete PO
router.delete('/po/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.purchaseOrder.delete({ where: { id: Number(id) } });
        res.json({ message: 'PO deleted' });
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to delete purchase order' });
    }
}));
// Budget endpoints
router.get('/budget', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        // Ensure budget line exists
        let budget = yield prisma.budgetLine.findFirst({ where: { month: monthStart } });
        if (!budget) {
            budget = yield prisma.budgetLine.create({ data: { month: monthStart, allocated: 250000, spent: 0, category: 'Procurement' } });
        }
        // Calculate spent from POs of month
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        const pos = yield prisma.purchaseOrder.findMany({ where: { date: { gte: monthStart, lte: monthEnd } } });
        const spent = pos.reduce((s, p) => s + (p.value || 0), 0);
        const result = { allocated: budget.allocated, spent, remaining: Math.max(0, budget.allocated - spent), orders: pos.length };
        res.json(result);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to load budget' });
    }
}));
// Export budget report CSV
router.get('/budget/export', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const pos = yield prisma.purchaseOrder.findMany({ where: { date: { gte: monthStart } }, include: { vendor: true }, orderBy: { date: 'desc' } });
        const rows = pos.map((p) => { var _a; return ({ poNumber: p.poNumber, vendor: (_a = p.vendor) === null || _a === void 0 ? void 0 : _a.name, item: p.itemName, quantity: p.quantity, value: p.value, status: p.status, date: p.date.toISOString().slice(0, 10) }); });
        const { Parser } = yield Promise.resolve().then(() => __importStar(require('json2csv')));
        const parser = new Parser();
        const csv = parser.parse(rows);
        res.header('Content-Type', 'text/csv');
        res.attachment('budget_report.csv');
        res.send(csv);
    }
    catch (e) {
        res.status(500).json({ error: 'Failed to export budget report' });
    }
}));
exports.default = router;
