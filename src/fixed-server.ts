console.log('🔧 Starting WebStandard-compatible server...')

import { Elysia } from 'elysia'
import { createServer } from 'http'

const app = new Elysia()
  .get('/', () => {
    console.log('✅ Root endpoint called')
    return '🎉 SERVER IS WORKING!'
  })
  .get('/health', () => {
    console.log('✅ Health endpoint called')
    return { status: 'Healthy', timestamp: new Date().toISOString() }
  })

// Create HTTP server manually
const server = createServer(app.handle)

server.listen(3001, () => {
  console.log('🎯 SERVER STARTED on http://localhost:3001')
  console.log('📝 Endpoints: /, /health')
  console.log('✅ Ready for requests!')
})
