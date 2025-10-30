const express = require('express')
const cors = require('cors')
const { PrismaClient } = require('@prisma/client')
const { hashPassword, comparePassword, generateToken, verifyToken } = require('./dist/utils/auth')
const { emailService } = require('./dist/services/email.service')

const app = express()
const prisma = new PrismaClient()

app.use(cors())
app.use(express.json())

// Basic routes
app.get('/', (req, res) => {
  res.json({ 
    message: '🎉 Event Management API is running on Express!',
    database: 'Connected to PostgreSQL via Prisma',
    timestamp: new Date().toISOString()
  })
})

app.get('/health', (req, res) => {
  res.json({
    status: '✅ Healthy',
    database: 'Connected',
    service: 'Event API v1.0 - Express'
  })
})

app.get('/events', async (req, res) => {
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
    res.json(events)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Auth routes
app.post('/auth/register', async (req, res) => {
  try {
    const { email, password, role = 'ATTENDEE' } = req.body
    
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' })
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

    res.json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' })
    }

    const isValidPassword = await comparePassword(password, user.password)
    
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid email or password' })
    }

    const token = generateToken(user.id, user.email, user.role)

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Start server
const PORT = 3001
app.listen(PORT, () => {
  console.log('🚀 Express server running on http://localhost:' + PORT)
  console.log('📝 Endpoints:')
  console.log('   - GET  /')
  console.log('   - GET  /health')
  console.log('   - GET  /events')
  console.log('   - POST /auth/register')
  console.log('   - POST /auth/login')
})
