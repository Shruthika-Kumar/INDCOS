"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
// POST /api/auth/login { username, password }
router.post('/login', (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password)
        return res.status(400).json({ error: 'username and password required' });
    // Only accept admin/admin123 credentials
    if (username === 'admin' && password === 'admin123') {
        const token = jsonwebtoken_1.default.sign({ sub: username, role: 'admin' }, JWT_SECRET, { expiresIn: '2h' });
        res.json({ token, user: { username, role: 'admin' } });
    }
    else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});
// GET /api/auth/me  (expects Bearer token)
router.get('/me', (req, res) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    try {
        const payload = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        res.json({ user: { username: payload.sub } });
    }
    catch (_a) {
        res.status(401).json({ error: 'unauthorized' });
    }
});
exports.default = router;
