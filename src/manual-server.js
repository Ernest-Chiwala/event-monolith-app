console.log('🔧 Starting Manual Body Parsing Server...')

import { createServer } from 'http'
import { PrismaClient } from '@prisma/client'
import { hashPassword, comparePassword, generateToken, verifyToken } from './utils/auth.js'

const prisma = new PrismaClient()

// Create HTTP server with manual request handling
const server = createServer(async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.statusCode = 200
    res.end()
    return
  }

  try {
    // Parse URL
    const url = new URL(req.url, 'http://localhost:3001')
    const pathname = url.pathname
    
    console.log('Request:', req.method, pathname)

    // Handle different routes
    if (req.method === 'GET' && pathname === '/') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({
        message: '🎉 Event Management API is running!',
        status: 'Working'
      }))
      return
    }

    if (req.method === 'GET' && pathname === '/health') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({
        status: '✅ Healthy'
      }))
      return
    }

    if (req.method === 'GET' && pathname === '/events') {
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
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(events))
      } catch (error) {
        res.statusCode = 500
        res.end(JSON.stringify({ error: error.message }))
      }
      return
    }

    // Handle POST requests with JSON body
    if (req.method === 'POST') {
      // Read and parse the request body
      const body = await new Promise((resolve, reject) => {
        let data = ''
        req.on('data', chunk => data += chunk)
        req.on('end', () => {
          try {
            resolve(JSON.parse(data))
          } catch (error) {
            reject(error)
          }
        })
        req.on('error', reject)
      })

      console.log('Parsed body:', body)

      // Auth routes
      if (pathname === '/auth/register') {
        try {
          const { email, password, role = 'ATTENDEE' } = body
          
          const existingUser = await prisma.user.findUnique({
            where: { email }
          })

          if (existingUser) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'User already exists' }))
            return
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

          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({
            message: 'User registered successfully',
            user: {
              id: user.id,
              email: user.email,
              role: user.role
            },
            token
          }))
        } catch (error) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: error.message }))
        }
        return
      }

      if (pathname === '/auth/login') {
        try {
          const { email, password } = body

          const user = await prisma.user.findUnique({
            where: { email }
          })

          if (!user) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'Invalid email or password' }))
            return
          }

          const isValidPassword = await comparePassword(password, user.password)
          
          if (!isValidPassword) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'Invalid email or password' }))
            return
          }

          const token = generateToken(user.id, user.email, user.role)

          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({
            message: 'Login successful',
            user: {
              id: user.id,
              email: user.email,
              role: user.role
            },
            token
          }))
        } catch (error) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: error.message }))
        }
        return
      }
    }

    // Handle unknown routes
    res.statusCode = 404
    res.end(JSON.stringify({ error: 'Route not found' }))
    
  } catch (error) {
    console.log('Server error:', error)
    res.statusCode = 500
    res.end(JSON.stringify({ error: 'Internal server error' }))
  }
})

server.listen(3001, () => {
  console.log('🚀 Manual Body Parsing Server running on http://localhost:3001')
  console.log('✅ Ready for testing!')
  console.log('📝 Endpoints:')
  console.log('   - GET  /')
  console.log('   - GET  /health')
  console.log('   - GET  /events')
  console.log('   - POST /auth/register')
  console.log('   - POST /auth/login')
})
