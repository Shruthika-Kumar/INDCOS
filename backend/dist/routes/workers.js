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
// GET /api/workers - list all workers
router.get('/', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const workers = yield prisma.worker.findMany();
        res.json(workers);
    }
    catch (error) {
        console.error('Error fetching workers:', error);
        res.status(500).json({ error: 'Failed to fetch workers' });
    }
}));
// POST /api/workers - create a new worker
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, role, wageRate, email, phone, shift, status, joinDate, performance, leaveBalance } = req.body;
        const worker = yield prisma.worker.create({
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
    }
    catch (error) {
        console.error('Error creating worker:', error);
        res.status(500).json({ error: 'Failed to create worker' });
    }
}));
// PUT /api/workers/:id - update a worker
router.put('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const updateData = req.body;
        // Convert date strings to Date objects if present
        if (updateData.joinDate) {
            updateData.joinDate = new Date(updateData.joinDate);
        }
        const worker = yield prisma.worker.update({
            where: { id: parseInt(id) },
            data: updateData
        });
        console.log('Worker updated:', worker);
        res.json(worker);
    }
    catch (error) {
        console.error('Error updating worker:', error);
        res.status(500).json({ error: 'Failed to update worker' });
    }
}));
// DELETE /api/workers/:id - delete a worker
router.delete('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.worker.delete({
            where: { id: parseInt(id) }
        });
        console.log('Worker deleted:', id);
        res.json({ message: 'Worker deleted successfully' });
    }
    catch (error) {
        console.error('Error deleting worker:', error);
        res.status(500).json({ error: 'Failed to delete worker' });
    }
}));
exports.default = router;
