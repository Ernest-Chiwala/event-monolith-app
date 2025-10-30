import { Elysia } from 'elysia'
import { createServer } from 'http'

const app = new Elysia()
  .get('/', () => '🎉 WORKING ON PORT 8080!')
  .get('/health', () => '✅ HEALTHY')

const server = createServer(app.handle)
server.listen(8080, () => {
  console.log('🚀 Server on http://localhost:8080')
})
