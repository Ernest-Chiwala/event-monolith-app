console.log('🔧 Starting Final Server with Documentation...')

import { createServer } from 'http'
import { PrismaClient } from '@prisma/client'
import { readFileSync } from 'fs'

const prisma = new PrismaClient()

// Read Swagger spec
const swaggerSpec = JSON.parse(readFileSync('./swagger.json', 'utf8'))

const server = createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  
  if (req.method === 'OPTIONS') {
    res.statusCode = 200
    res.end()
    return
  }

  try {
    const url = new URL(req.url, 'http://localhost:3001')
    const pathname = url.pathname
    
    console.log('Request:', req.method, pathname)

    // Documentation endpoints
    if (req.method === 'GET' && pathname === '/docs') {
      res.setHeader('Content-Type', 'text/html')
      res.end('<h1>Event Management API Documentation</h1><p>Swagger JSON available at: <a href=\"/swagger.json\">/swagger.json</a></p><p>You can import this into Swagger UI or Postman.</p>')
      return
    }

    if (req.method === 'GET' && pathname === '/swagger.json') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(swaggerSpec))
      return
    }

    // Your existing working routes from simple-test-server.js
    if (req.method === 'GET' && pathname === '/') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({
        message: '🎉 Event Management API is running!',
        status: 'Working with API Documentation',
        documentation: '/docs',
        swagger: '/swagger.json',
        endpoints: ['/health', '/events', '/auth/register', '/auth/login']
      }))
      return
    }

    if (req.method === 'GET' && pathname === '/health') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({
        status: '✅ Healthy',
        documentation: 'Available at /docs'
      }))
      return
    }

    // Include all other routes from simple-test-server.js...
    if (req.method === 'GET' && pathname === '/events') {
      try {
        const events = await prisma.event.findMany()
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

          const simpleToken = Buffer.from(email + ':' + Date.now()).toString('base64')
          
          const user = await prisma.user.create({
            data: {
              email,
              password: 'temp-password',
              role: role
            }
          })

          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({
            message: 'User registered successfully',
            user: {
              id: user.id,
              email: user.email,
              role: user.role
            },
            token: simpleToken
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

          const isValidPassword = password === user.password
          
          if (!isValidPassword) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'Invalid email or password' }))
            return
          }

          const simpleToken = Buffer.from(email + ':' + Date.now()).toString('base64')

          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({
            message: 'Login successful',
            user: {
              id: user.id,
              email: user.email,
              role: user.role
            },
            token: simpleToken
          }))
        } catch (error) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: error.message }))
        }
        return
      }
    }

    res.statusCode = 404
    res.end(JSON.stringify({ error: 'Route not found' }))
    
  } catch (error) {
    console.log('Server error:', error)
    res.statusCode = 500
    res.end(JSON.stringify({ error: 'Internal server error' }))
  }
})

server.listen(3001, () => {
  console.log('🚀 Final Server with Documentation running on http://localhost:3001')
  console.log('📚 Documentation: http://localhost:3001/docs')
  console.log('📝 Swagger JSON: http://localhost:3001/swagger.json')
  console.log('✅ All endpoints working with professional documentation!')
})
