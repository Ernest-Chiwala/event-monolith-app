import { Elysia } from 'elysia'
import { swagger } from '@elysiajs/swagger'
import { PrismaClient } from '@prisma/client'

const app = new Elysia()

// Add Swagger documentation
app.use(swagger({
  path: '/docs',
  documentation: {
    info: {
      title: 'Event Management API',
      version: '1.0.0',
      description: 'Complete Event Management System with Authentication, User Roles, and Real-time Features'
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Events', description: 'Event management endpoints' },
      { name: 'RSVP', description: 'Event attendance endpoints' }
    ]
  }
}))

// Your existing routes will be automatically documented

export default app
