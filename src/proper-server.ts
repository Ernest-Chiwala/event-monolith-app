console.log('🔧 Starting server with proper HTTP responses...')

import { Elysia } from 'elysia'
import { createServer } from 'http'

const app = new Elysia()
  .get('/', ({ set }) => {
    console.log('✅ Root endpoint called')
    set.status = 200
    return { 
      message: '🎉 SERVER IS WORKING!',
      status: 'Healthy',
      timestamp: new Date().toISOString()
    }
  })
  .get('/health', ({ set }) => {
    console.log('✅ Health endpoint called')
    set.status = 200
    return { 
      status: 'Healthy', 
      service: 'Event API',
      timestamp: new Date().toISOString() 
    }
  })
  .get('/events', async ({ set }) => {
    try {
      console.log('✅ Events endpoint called')
      const { PrismaClient } = await import('@prisma/client')
      const prisma = new PrismaClient()
      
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
      
      set.status = 200
      return events
    } catch (error) {
      console.log('❌ Events error:', error.message)
      set.status = 500
      return { error: error.message }
    }
  })

// Create HTTP server
const server = createServer(async (req, res) => {
  console.log('📨 Incoming request:', req.method, req.url)
  
  try {
    const response = await app.handle(req)
    
    // Copy headers and status
    res.statusCode = response.status
    response.headers.forEach((value, key) => {
      res.setHeader(key, value)
    })
    
    // Send the response
    const body = await response.text()
    res.end(body)
    
    console.log('✅ Response sent:', response.status)
  } catch (error) {
    console.log('❌ Server error:', error)
    res.statusCode = 500
    res.end(JSON.stringify({ error: 'Internal server error' }))
  }
})

server.listen(3001, () => {
  console.log('🎯 SERVER STARTED on http://localhost:3001')
  console.log('📝 Endpoints: /, /health, /events')
  console.log('✅ Ready for requests!')
})
