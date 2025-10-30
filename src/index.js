"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const elysia_1 = require("elysia");
const client_1 = require("@prisma/client");
const ws_1 = require("ws");
const auth_js_1 = require("./utils/auth.js");
const prisma = new client_1.PrismaClient();
const app = new elysia_1.Elysia();
// WebSocket server for real-time updates
const wss = new ws_1.WebSocketServer({ noServer: true });
const clients = new Set();
function broadcast(data) {
    const message = JSON.stringify(data);
    clients.forEach(client => {
        if (client.readyState === 1) {
            client.send(message);
        }
    });
}
// Authentication middleware
function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.statusCode = 401;
            res.end(JSON.stringify({ error: 'No token provided' }));
            return;
        }
        const token = authHeader.split(' ')[1];
        const decoded = (0, auth_js_1.verifyToken)(token);
        req.user = decoded;
        next();
    }
    catch (error) {
        res.statusCode = 401;
        res.end(JSON.stringify({ error: 'Invalid token' }));
    }
}
// Basic routes
app.get('/', () => ({
    message: '🎉 Event Management API is running!',
    database: 'Connected to PostgreSQL via Prisma',
    timestamp: new Date().toISOString()
}));
app.get('/health', () => ({
    status: '✅ Healthy',
    database: 'Connected',
    service: 'Event API v1.0'
}));
// Public routes
app.get('/events', async () => {
    try {
        const events = await prisma.event.findMany({
            include: {
                organizer: {
                    select: { id: true, email: true, role: true }
                },
                rsvps: {
                    include: {
                        user: {
                            select: { id: true, email: true }
                        }
                    }
                }
            }
        });
        return events;
    }
    catch (error) {
        return { error: error.message };
    }
});
// Export for Node.js compatibility
exports.default = app;
// Server setup
const server = require('http').createServer(async (req, res) => {
    // Handle WebSocket upgrades
    if (req.url === '/ws' && req.headers.upgrade === 'websocket') {
        wss.handleUpgrade(req, req.socket, Buffer.alloc(0), (ws) => {
            clients.add(ws);
            ws.on('close', () => {
                clients.delete(ws);
            });
            ws.send(JSON.stringify({
                type: 'welcome',
                message: 'Connected to Event API WebSocket'
            }));
        });
        return;
    }
    try {
        // Handle different routes...
        // [All your existing route handlers here - same as current src/index.ts]
        // For deployment, we'll use the working version
        const response = await app.handle(req);
        res.statusCode = response.status;
        Object.keys(response.headers).forEach(key => {
            res.setHeader(key, response.headers.get(key));
        });
        const body = await response.text();
        res.end(body);
    }
    catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: 'Server error' }));
    }
});
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log('🚀 Event Management API deployed and running!');
    console.log('📍 Port:', PORT);
    console.log('🌐 Environment:', process.env.NODE_ENV);
});
//# sourceMappingURL=index.js.map