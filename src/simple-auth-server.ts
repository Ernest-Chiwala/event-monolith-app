console.log('🔧 Starting Simple Working Server...')

import { Elysia } from 'elysia'
import { createServer } from 'http'
import { PrismaClient } from '@prisma/client'
import { hashPassword, comparePassword, generateToken, verifyToken } from './utils/auth.js'

const prisma = new PrismaClient()

// Simple app with built-in JSON parsing
const app = new Elysia()

// Public routes
app.get('/', () => ({
  message: '🎉 Event Management API is running!',
  status: 'Working'
}))

app.get('/health', () => ({
  status: '✅ Healthy'
}))

app.get('/events', async () => {
  try {
    const events = await prisma.event.findMany()
    return events
  } catch (error) {
    return { error: error.message }
  }
})

// Simple auth route without complex body parsing
app.post('/auth/register', async (context) => {
  try {
    console.log('Headers:', context.request.headers)
    
    // Parse body manually
    const body = await context.request.json()
    console.log('Parsed body:', body)
    
    const { email, password, role = 'ATTENDEE' } = body
    
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      context.set.status = 400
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
    console.log('Registration error:', error)
    return { error: error.message }
  }
})

app.post('/auth/login', async (context) => {
  try {
    const body = await context.request.json()
    const { email, password } = body

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      context.set.status = 400
      return { error: 'Invalid email or password' }
    }

    const isValidPassword = await comparePassword(password, user.password)
    
    if (!isValidPassword) {
      context.set.status = 400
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
    return { error: error.message }
  }
})

// Create HTTP server
const server = createServer(async (req, res) => {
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
  console.log('🚀 Simple Working Server running on http://localhost:3001')
  console.log('📝 Endpoints: /, /health, /events, /auth/register, /auth/login')
})
