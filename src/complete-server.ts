console.log('🔧 Starting COMPLETE Event Management Server...')

import { Elysia } from 'elysia'
import { createServer } from 'http'
import { PrismaClient } from '@prisma/client'
import { hashPassword, comparePassword, generateToken, verifyToken } from './utils/auth.js'
import { emailService } from './services/email.service.js'

const prisma = new PrismaClient()

const app = new Elysia()

// WebSocket setup for real-time updates
const WebSocket = require('ws')
const wss = new WebSocket.Server({ noServer: true })
const clients = new Set()

function broadcast(data) {
  const message = JSON.stringify(data)
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message)
    }
  })
}

// Authentication middleware
const requireAuth = (handler) => async (req) => {
  try {
    const authHeader = req.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'No token provided' }), { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    const decoded = verifyToken(token)
    
    // Add user to request context
    req.user = decoded
    return handler(req)
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Invalid token' }), { status: 401 })
  }
}

// Public routes
app.get('/', ({ set }) => {
  return {
    message: '🎉 Event Management API is running!',
    database: 'Connected to PostgreSQL via Prisma',
    timestamp: new Date().toISOString(),
    features: ['Authentication', 'Events', 'RSVP', 'Real-time Updates', 'Email Service']
  }
})

app.get('/health', ({ set }) => {
  return {
    status: '✅ Healthy',
    database: 'Connected',
    service: 'Event API v1.0 - Complete'
  }
})

app.get('/events', async ({ set }) => {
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
    })
    return events
  } catch (error) {
    set.status = 500
    return { error: error.message }
  }
})

// Auth routes
app.post('/auth/register', async ({ body, set }) => {
  try {
    const { email, password, role = 'ATTENDEE' } = body
    
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      set.status = 400
      return { error: 'User already exists' }
    }

    const hashedPassword = await hashPassword(password)
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: role
      }
    })

    // Send welcome email
    emailService.sendWelcomeEmail(user.email, user.email.split('@')[0])

    const token = generateToken(user.id, user.email, user.role)

    return {
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    }
  } catch (error) {
    set.status = 500
    return { error: error.message }
  }
})

app.post('/auth/login', async ({ body, set }) => {
  try {
    const { email, password } = body

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      set.status = 400
      return { error: 'Invalid email or password' }
    }

    const isValidPassword = await comparePassword(password, user.password)
    
    if (!isValidPassword) {
      set.status = 400
      return { error: 'Invalid email or password' }
    }

    const token = generateToken(user.id, user.email, user.role)

    return {
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    }
  } catch (error) {
    set.status = 500
    return { error: error.message }
  }
})

// Protected routes - Event management
app.post('/events', async ({ body, set, request }) => {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      set.status = 401
      return { error: 'No token provided' }
    }

    const token = authHeader.split(' ')[1]
    const user = verifyToken(token)

    const { title, description, date, location } = body
    
    const event = await prisma.event.create({
      data: {
        title,
        description,
        date: new Date(date),
        location,
        organizerId: user.userId
      },
      include: {
        organizer: {
          select: { id: true, email: true, role: true }
        }
      }
    })

    // Broadcast real-time update
    broadcast({
      type: 'event_created',
      event: event,
      timestamp: new Date().toISOString()
    })

    return event
  } catch (error) {
    set.status = 500
    return { error: error.message }
  }
})

// RSVP endpoint
app.post('/events/:id/rsvp', async ({ params, body, set, request }) => {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      set.status = 401
      return { error: 'No token provided' }
    }

    const token = authHeader.split(' ')[1]
    const user = verifyToken(token)

    const { status = 'GOING' } = body
    
    const rsvp = await prisma.rSVP.upsert({
      where: {
        userId_eventId: {
          userId: user.userId,
          eventId: params.id
        }
      },
      update: {
        status: status
      },
      create: {
        userId: user.userId,
        eventId: params.id,
        status: status
      },
      include: {
        user: {
          select: { id: true, email: true }
        },
        event: {
          select: { id: true, title: true }
        }
      }
    })

    // Broadcast real-time update
    broadcast({
      type: 'rsvp_updated',
      rsvp: rsvp,
      timestamp: new Date().toISOString()
    })

    return rsvp
  } catch (error) {
    set.status = 500
    return { error: error.message }
  }
})

// Create HTTP server with WebSocket support
const server = createServer(async (req, res) => {
  // Handle WebSocket upgrades
  if (req.url === '/ws' && req.headers.upgrade === 'websocket') {
    wss.handleUpgrade(req, req.socket, Buffer.alloc(0), (ws) => {
      clients.add(ws)
      console.log('🔌 New WebSocket client connected')
      
      ws.on('close', () => {
        clients.delete(ws)
        console.log('🔌 WebSocket client disconnected')
      })
      
      ws.send(JSON.stringify({ 
        type: 'welcome', 
        message: 'Connected to Event API WebSocket',
        timestamp: new Date().toISOString()
      }))
    })
    return
  }
  
  // Handle HTTP requests
  try {
    const response = await app.handle(req)
    
    res.statusCode = response.status
    response.headers.forEach((value, key) => {
      res.setHeader(key, value)
    })
    
    const body = await response.text()
    res.end(body)
  } catch (error) {
    console.log('❌ Server error:', error)
    res.statusCode = 500
    res.end(JSON.stringify({ error: 'Internal server error' }))
  }
})

server.listen(3001, () => {
  console.log('🚀 COMPLETE Event Management Server running on http://localhost:3001')
  console.log('🔌 WebSocket available at ws://localhost:3001/ws')
  console.log('📝 Available endpoints:')
  console.log('   - GET  /')
  console.log('   - GET  /health')
  console.log('   - GET  /events')
  console.log('   - POST /auth/register')
  console.log('   - POST /auth/login')
  console.log('   - POST /events (protected)')
  console.log('   - POST /events/:id/rsvp (protected)')
})
