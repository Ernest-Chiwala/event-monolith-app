import { Elysia, t } from 'elysia'
import { swagger } from '@elysiajs/swagger'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Create app WITHOUT .listen() at the end
const app = new Elysia()
  .use(swagger({
    path: '/docs',
    documentation: {
      info: {
        title: 'Event Management API',
        version: '1.0.0',
        description: 'Complete Event Management System'
      }
    }
  }))
  .get('/', () => ({
    message: '🎉 Event Management API is running!',
    database: 'Connected to PostgreSQL via Prisma',
    timestamp: new Date().toISOString(),
    docs: '/docs'
  }))
  .get('/health', () => ({
    status: '✅ Healthy',
    database: 'Connected',
    service: 'Event API v1.0'
  }))
  .get('/events', async () => {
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
    } catch (error: any) {
      return { error: error.message }
    }
  })

// Start the server properly
app.listen(3001, () => {
  console.log('🚀 Server running on http://localhost:3001')
  console.log('📚 Swagger docs at http://localhost:3001/docs')
})
