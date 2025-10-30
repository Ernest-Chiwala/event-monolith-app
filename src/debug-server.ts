console.log('🔧 Starting server with debug info...')

import { Elysia } from 'elysia'

const app = new Elysia()
  .get('/', ({ set }) => {
    console.log('✅ Root endpoint called')
    return '🎉 SERVER IS WORKING!'
  })
  .get('/health', ({ set }) => {
    console.log('✅ Health endpoint called') 
    return { status: 'Healthy', timestamp: new Date().toISOString() }
  })
  .onError(({ code, error }) => {
    console.log('❌ Server error:', code, error)
    return { error: error.message }
  })

console.log('🚀 About to start server...')
app.listen(3001, () => {
  console.log('🎯 SERVER STARTED on http://localhost:3001')
  console.log('📝 Endpoints: /, /health')
})
