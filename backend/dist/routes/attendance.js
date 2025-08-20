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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const json2csv_1 = require("json2csv");
const nodemailer_1 = __importDefault(require("nodemailer"));
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)();
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
const transporter = nodemailer_1.default.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});
function sendAttendanceEmail(to, workerName, status, wage) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('Attempting to send email to', to);
        yield transporter.sendMail({
            from: `Indco <${process.env.EMAIL_USER}>`,
            to,
            subject: 'Your Attendance & Wage Details',
            text: `Hi ${workerName}, your attendance for today is marked as ${status}. Wage: ₹${wage}`,
        }).then(() => {
            console.log('Email sent (background)');
        }).catch((err) => {
            console.error('Failed to send email:', err);
        });
    });
}
// GET /api/attendance?date=YYYY-MM-DD - list attendance for a date
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const date = req.query.date;
        const where = date ? {
            date: {
                gte: new Date(date + 'T00:00:00.000Z'),
                lt: new Date(date + 'T23:59:59.999Z'),
            },
        } : {};
        const attendance = yield prisma.attendance.findMany({
            where,
            include: { worker: true },
            orderBy: { date: 'desc' },
        });
        res.json(attendance);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch attendance' });
    }
}));
// POST /api/attendance/clock-in { workerId }
router.post('/clock-in', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    console.log('Clock in endpoint hit', req.body);
    try {
        const { workerId } = req.body;
        const now = new Date();
        const today = new Date(now.toISOString().slice(0, 10));
        // Check if already clocked in today
        const existing = yield prisma.attendance.findFirst({
            where: { workerId, date: today },
        });
        if (existing) {
            return res.status(400).json({ error: 'Already clocked in today' });
        }
        const worker = yield prisma.worker.findUnique({ where: { id: workerId } });
        console.log('Worker object:', worker);
        const attendance = yield prisma.attendance.create({
            data: {
                workerId,
                date: today,
                timeIn: now,
                status: 'Present',
            },
        });
        // Send email after clock in (async)
        if (worker && worker.email) {
            sendAttendanceEmail(worker.email, worker.name, 'Present', '0.00')
                .then(() => console.log('Email sent (background)'))
                .catch((err) => console.error('Failed to send email:', err));
        }
        res.json(attendance);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to clock in' });
    }
}));
// POST /api/attendance/clock-out { workerId }
router.post('/clock-out', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    console.log('Clock out endpoint hit', req.body);
    try {
        const { workerId } = req.body;
        const today = new Date(new Date().toISOString().slice(0, 10));
        const attendance = yield prisma.attendance.findFirst({
            where: { workerId, date: today },
        });
        if (!attendance) {
            return res.status(400).json({ error: 'Not clocked in today' });
        }
        if (attendance.timeOut) {
            return res.status(400).json({ error: 'Already clocked out today' });
        }
        const updated = yield prisma.attendance.update({
            where: { id: attendance.id },
            data: { timeOut: new Date() },
        });
        // Calculate wage after clock out
        const worker = yield prisma.worker.findUnique({ where: { id: workerId } });
        console.log('Worker object:', worker);
        let wage = '0.00';
        if (attendance.timeIn) {
            const wageRate = (worker === null || worker === void 0 ? void 0 : worker.wageRate) || 0;
            const timeIn = new Date(attendance.timeIn);
            const timeOut = new Date(updated.timeOut);
            const hoursWorked = (timeOut.getTime() - timeIn.getTime()) / (1000 * 60 * 60);
            const overtime = Math.max(0, hoursWorked - 8);
            const baseWage = wageRate * Math.min(hoursWorked, 8);
            const overtimePay = overtime * wageRate * 1.5;
            wage = (baseWage + overtimePay).toFixed(2);
        }
        // Send email after clock out (async)
        if (worker && worker.email) {
            sendAttendanceEmail(worker.email, worker.name, 'Present', wage)
                .then(() => console.log('Email sent (background)'))
                .catch((err) => console.error('Failed to send email:', err));
        }
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to clock out' });
    }
}));
// GET /api/wages/today - calculate today's wage for each worker
router.get('/wages/today', (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const todayStr = new Date().toISOString().slice(0, 10);
        const today = new Date(todayStr);
        const attendance = yield prisma.attendance.findMany({
            where: { date: today },
            include: { worker: true },
        });
        const results = attendance.map((att) => {
            const wageRate = att.worker.wageRate || 0;
            let hoursWorked = 0;
            let overtime = 0;
            if (att.timeIn && att.timeOut) {
                hoursWorked = (new Date(att.timeOut).getTime() - new Date(att.timeIn).getTime()) / (1000 * 60 * 60);
                overtime = Math.max(0, hoursWorked - 8);
            }
            const wage = wageRate * Math.min(hoursWorked, 8);
            const overtimePay = overtime * wageRate * 1.5;
            const totalPay = wage + overtimePay;
            return {
                workerId: att.workerId,
                name: att.worker.name,
                wageRate,
                hoursWorked: hoursWorked.toFixed(2),
                overtime: overtime.toFixed(2),
                wage: wage.toFixed(2),
                overtimePay: overtimePay.toFixed(2),
                totalPay: totalPay.toFixed(2),
            };
        });
        res.json(results);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to calculate wages' });
    }
}));
// GET /api/attendance/range?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/range', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.query;
        const startDate = new Date(start);
        const endDate = new Date(end);
        const attendance = yield prisma.attendance.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            include: { worker: true },
            orderBy: { date: 'asc' },
        });
        res.json(attendance);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch attendance range' });
    }
}));
// GET /api/wages/range?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/wages/range', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.query;
        const startDate = new Date(start);
        const endDate = new Date(end);
        const attendance = yield prisma.attendance.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            include: { worker: true },
            orderBy: { date: 'asc' },
        });
        const results = attendance.map((att) => {
            const wageRate = att.worker.wageRate || 0;
            let hoursWorked = 0;
            let overtime = 0;
            if (att.timeIn && att.timeOut) {
                hoursWorked = (new Date(att.timeOut).getTime() - new Date(att.timeIn).getTime()) / (1000 * 60 * 60);
                overtime = Math.max(0, hoursWorked - 8);
            }
            const wage = wageRate * Math.min(hoursWorked, 8);
            const overtimePay = overtime * wageRate * 1.5;
            const totalPay = wage + overtimePay;
            return {
                workerId: att.workerId,
                name: att.worker.name,
                date: att.date,
                wageRate,
                hoursWorked: hoursWorked.toFixed(2),
                overtime: overtime.toFixed(2),
                wage: wage.toFixed(2),
                overtimePay: overtimePay.toFixed(2),
                totalPay: totalPay.toFixed(2),
            };
        });
        res.json(results);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch wage range' });
    }
}));
// GET /api/attendance/export?start=YYYY-MM-DD&end=YYYY-MM-DD (CSV)
router.get('/export', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.query;
        const startDate = new Date(start);
        const endDate = new Date(end);
        const attendance = yield prisma.attendance.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            include: { worker: true },
            orderBy: { date: 'asc' },
        });
        const data = attendance.map((att) => ({
            workerId: att.workerId,
            name: att.worker.name,
            date: att.date.toISOString().slice(0, 10),
            timeIn: att.timeIn ? new Date(att.timeIn).toLocaleTimeString() : '',
            timeOut: att.timeOut ? new Date(att.timeOut).toLocaleTimeString() : '',
            status: att.status,
            remarks: att.remarks || '',
        }));
        const parser = new json2csv_1.Parser();
        const csv = parser.parse(data);
        res.header('Content-Type', 'text/csv');
        res.attachment('attendance.csv');
        res.send(csv);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to export attendance' });
    }
}));
// GET /api/wages/export?start=YYYY-MM-DD&end=YYYY-MM-DD (CSV)
router.get('/wages/export', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.query;
        const startDate = new Date(start);
        const endDate = new Date(end);
        const attendance = yield prisma.attendance.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            include: { worker: true },
            orderBy: { date: 'asc' },
        });
        const data = attendance.map((att) => {
            const wageRate = att.worker.wageRate || 0;
            let hoursWorked = 0;
            let overtime = 0;
            if (att.timeIn && att.timeOut) {
                hoursWorked = (new Date(att.timeOut).getTime() - new Date(att.timeIn).getTime()) / (1000 * 60 * 60);
                overtime = Math.max(0, hoursWorked - 8);
            }
            const wage = wageRate * Math.min(hoursWorked, 8);
            const overtimePay = overtime * wageRate * 1.5;
            const totalPay = wage + overtimePay;
            return {
                workerId: att.workerId,
                name: att.worker.name,
                date: att.date.toISOString().slice(0, 10),
                wageRate,
                hoursWorked: hoursWorked.toFixed(2),
                overtime: overtime.toFixed(2),
                wage: wage.toFixed(2),
                overtimePay: overtimePay.toFixed(2),
                totalPay: totalPay.toFixed(2),
            };
        });
        const parser = new json2csv_1.Parser();
        const csv = parser.parse(data);
        res.header('Content-Type', 'text/csv');
        res.attachment('wages.csv');
        res.send(csv);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to export wages' });
    }
}));
exports.default = router;
