import { Elysia, t } from 'elysia'
import { swagger } from '@elysiajs/swagger'
import { cors } from '@elysiajs/cors'
import { jwt } from '@elysiajs/jwt'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

// Initialize Prisma client
export const prisma = new PrismaClient()

// Store connected WebSocket clients
const clients = new Set()

// Broadcast function for realtime updates
export function broadcast(data: any) {
  const message = JSON.stringify(data)
  clients.forEach((client: any) => {
    if (client.readyState === 1) { // 1 = OPEN
      client.send(message)
    }
  })
}

// Main app setup with plugins
const app = new Elysia()
  .use(swagger({
    documentation: {
      info: {
        title: 'Event Management API',
        version: '1.0.0',
        description: 'API for managing events with realtime updates'
      }
    }
  }))
  .use(cors())
  .use(jwt({
    name: 'jwt',
    secret: process.env.JWT_SECRET || 'your-fallback-secret',
    exp: '7d'
  }))
  .get('/', () => 'Event Management API is running!')
  .get('/health', () => ({ status: 'OK', timestamp: new Date().toISOString() }))

// WebSocket endpoint - Elysia native WebSocket
app.ws('/ws', {
  open(ws) {
    console.log('WebSocket connection opened')
    clients.add(ws)
    ws.send(JSON.stringify({ type: 'connected', message: 'Connected to event updates' }))
  },
  close(ws) {
    console.log('WebSocket connection closed')
    clients.delete(ws)
  },
  message(ws, message) {
    console.log('WebSocket message received:', message)
  }
})

// Basic auth route for testing
app.post('/auth/login', async ({ body, set }) => {
  try {
    const { email, password } = body as any;

    // For testing - create a default user if none exists
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          role: 'ADMIN'
        }
      });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      set.status = 401;
      return { error: 'Invalid credentials' };
    }

    return {
      message: 'Login successful',
      user: { id: user.id, email: user.email, role: user.role }
    };
  } catch (error) {
    set.status = 500;
    return { error: 'Login failed' };
  }
}, {
  body: t.Object({
    email: t.String(),
    password: t.String()
  })
})

// Add a test event endpoint to demonstrate realtime updates
app.post('/events/test', async ({ set }) => {
  try {
    // Create a test user first if needed
    const testUser = await prisma.user.upsert({
      where: { email: 'test@example.com' },
      update: {},
      create: {
        email: 'test@example.com',
        password: await bcrypt.hash('password123', 10),
        role: 'ORGANIZER'
      }
    });

    // Create test event
    const event = await prisma.event.create({
      data: {
        title: 'Test Event',
        description: 'This is a test event for WebSocket demo',
        date: new Date(Date.now() + 24 * 60 * 60 * 1000),
        location: 'Test Location',
        organizerId: testUser.id,
        approved: true
      }
    });

    // Broadcast to all connected WebSocket clients
    broadcast({
      type: 'event_created',
      event: event
    });

    return {
      message: 'Test event created and broadcasted via WebSocket',
      event
    };
  } catch (error) {
    console.error('Error creating test event:', error);
    set.status = 500;
    return { error: 'Failed to create test event' };
  }
})

// Get all events
app.get('/events', async () => {
  const events = await prisma.event.findMany({
    where: { approved: true },
    include: {
      organizer: {
        select: {
          email: true,
          role: true
        }
      },
      rsvps: true
    }
  });
  return { events };
})

const PORT = process.env.PORT || 3000;

// Use the Node adapter for WebSocket support
app.listen({
  port: PORT,
  hostname: '0.0.0.0'
}, () => {
  console.log('Elysia is running at http://localhost:' + PORT);
  console.log('Swagger documentation available at http://localhost:' + PORT + '/swagger');
  console.log('WebSocket available at ws://localhost:' + PORT + '/ws');
});

export default app;
