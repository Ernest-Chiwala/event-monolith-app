console.log('🔧 Starting Server with Correct Body Parsing...')

import { Elysia } from 'elysia'
import { createServer } from 'http'
import { PrismaClient } from '@prisma/client'
import { hashPassword, comparePassword, generateToken, verifyToken } from './utils/auth.js'

const prisma = new PrismaClient()

// Create app with Elysia's built-in JSON parser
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

// Auth routes using Elysia's body parsing
app.post('/auth/register', async ({ body, set }) => {
  try {
    console.log('Registration body received:', body)
    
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
    set.status = 500
    return { error: error.message }
  }
})

app.post('/auth/login', async ({ body, set }) => {
  try {
    console.log('Login body received:', body)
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
  console.log('🚀 Server with Correct Body Parsing running on http://localhost:3001')
  console.log('✅ Ready for authentication testing!')
})
