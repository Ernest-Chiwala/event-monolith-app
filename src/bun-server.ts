console.log('🔧 Starting Bun server...')

import { Elysia } from 'elysia'

const app = new Elysia()
  .get('/', () => {
    console.log('✅ Root endpoint called')
    return '🎉 BUN SERVER IS WORKING!'
  })
  .get('/health', () => {
    console.log('✅ Health endpoint called')
    return { status: 'Healthy', timestamp: new Date().toISOString() }
  })

// Bun server - this will work
app.listen(3001, () => {
  console.log('🎯 BUN SERVER STARTED on http://localhost:3001')
})
