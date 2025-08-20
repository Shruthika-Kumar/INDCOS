"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_1 = require("./middleware/auth");
const attendance_1 = __importDefault(require("./routes/attendance"));
const calendar_1 = __importDefault(require("./routes/calendar"));
const inventory_1 = __importDefault(require("./routes/inventory"));
const leafCollection_1 = __importDefault(require("./routes/leafCollection"));
const procurement_1 = __importDefault(require("./routes/procurement"));
const reports_1 = __importDefault(require("./routes/reports"));
const workers_1 = __importDefault(require("./routes/workers"));
const auth_2 = __importDefault(require("./routes/auth"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Health check endpoint moved to public routes section
// Public routes (no authentication required)
app.use('/api/auth', auth_2.default);
app.use('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
});
// Protected routes (authentication required)
app.use('/api/attendance', auth_1.authMiddleware, attendance_1.default);
app.use('/api/calendar', auth_1.authMiddleware, calendar_1.default);
app.use('/api/inventory', auth_1.authMiddleware, inventory_1.default);
app.use('/api/leaf-collection', auth_1.authMiddleware, leafCollection_1.default);
app.use('/api/procurement', auth_1.authMiddleware, procurement_1.default);
app.use('/api/reports', auth_1.authMiddleware, reports_1.default);
app.use('/api/workers', auth_1.authMiddleware, workers_1.default);
app.use('/api/notifications', auth_1.authMiddleware, notifications_1.default);
exports.default = app;
