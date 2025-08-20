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
// GET /api/calendar
// Optional query params:
//  - date=YYYY-MM-DD (returns events for that day)
//  - start=YYYY-MM-DD&end=YYYY-MM-DD (returns events in range)
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { date, start, end } = req.query;
        let where = {};
        if (date) {
            const dayStart = new Date(date + 'T00:00:00.000Z');
            const dayEnd = new Date(date + 'T23:59:59.999Z');
            where.startsAt = { gte: dayStart, lte: dayEnd };
        }
        else if (start || end) {
            const rangeStart = start ? new Date(start + 'T00:00:00.000Z') : new Date('1970-01-01T00:00:00.000Z');
            const rangeEnd = end ? new Date(end + 'T23:59:59.999Z') : new Date('2999-12-31T23:59:59.999Z');
            where.startsAt = { gte: rangeStart, lte: rangeEnd };
        }
        const events = yield prisma.calendarEvent.findMany({
            where,
            orderBy: { startsAt: 'asc' },
        });
        res.json(events);
    }
    catch (e) {
        console.error('Error fetching calendar events:', e);
        res.status(500).json({ error: 'Failed to fetch calendar events' });
    }
}));
// POST /api/calendar
// Body: { title: string, type?: string, date: 'YYYY-MM-DD', time: 'HH:MM', location?: string, notes?: string }
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, type, date, time, location, notes } = req.body;
        if (!title || !date || !time) {
            return res.status(400).json({ error: 'title, date and time are required' });
        }
        const startsAt = new Date(`${date}T${time}:00.000Z`);
        const created = yield prisma.calendarEvent.create({
            data: { title, type, startsAt, location, notes },
        });
        res.status(201).json(created);
    }
    catch (e) {
        console.error('Error creating calendar event:', e);
        res.status(500).json({ error: 'Failed to create calendar event' });
    }
}));
// PUT /api/calendar/:id
router.put('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { title, type, date, time, location, notes } = req.body;
        const data = { title, type, location, notes };
        if (date && time) {
            data.startsAt = new Date(`${date}T${time}:00.000Z`);
        }
        const updated = yield prisma.calendarEvent.update({ where: { id: Number(id) }, data });
        res.json(updated);
    }
    catch (e) {
        console.error('Error updating calendar event:', e);
        res.status(500).json({ error: 'Failed to update calendar event' });
    }
}));
// DELETE /api/calendar/:id
router.delete('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.calendarEvent.delete({ where: { id: Number(id) } });
        res.json({ message: 'Event deleted' });
    }
    catch (e) {
        console.error('Error deleting calendar event:', e);
        res.status(500).json({ error: 'Failed to delete calendar event' });
    }
}));
exports.default = router;
