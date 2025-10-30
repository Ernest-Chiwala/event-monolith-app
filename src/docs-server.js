console.log('🔧 Starting Documentation Server...')

import { createServer } from 'http'
import { readFileSync } from 'fs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Read the Swagger JSON file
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

    // Serve Swagger JSON
    if (req.method === 'GET' && pathname === '/swagger.json') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(swaggerSpec))
      return
    }

    // Serve API documentation page
    if (req.method === 'GET' && pathname === '/docs') {
      res.setHeader('Content-Type', 'text/html')
      res.end(\
<!DOCTYPE html>
<html>
<head>
    <title>Event Management API Documentation</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@3/swagger-ui.css" />
    <style>
        body { margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #333; text-align: center; margin-bottom: 30px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎉 Event Management API Documentation</h1>
        <div id="swagger-ui"></div>
    </div>
    <script src="https://unpkg.com/swagger-ui-dist@3/swagger-ui-bundle.js"></script>
    <script>
        SwaggerUIBundle({
            url: '/swagger.json',
            dom_id: '#swagger-ui',
            presets: [SwaggerUIBundle.presets.apis],
            layout: "BaseLayout"
        })
    </script>
</body>
</html>
      \)
      return
    }

    // Your existing API routes (copy from simple-test-server.js)
    if (req.method === 'GET' && pathname === '/') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({
        message: '🎉 Event Management API is running!',
        status: 'Working with Swagger Documentation',
        documentation: '/docs',
        swagger: '/swagger.json'
      }))
      return
    }

    // Include all your other routes from simple-test-server.js here...
    // (Health, events, auth/register, auth/login, etc.)

    res.statusCode = 404
    res.end(JSON.stringify({ error: 'Route not found' }))
    
  } catch (error) {
    console.log('Server error:', error)
    res.statusCode = 500
    res.end(JSON.stringify({ error: 'Internal server error' }))
  }
})

server.listen(3001, () => {
  console.log('🚀 Documentation Server running on http://localhost:3001')
  console.log('📚 API Documentation: http://localhost:3001/docs')
  console.log('📝 Swagger JSON: http://localhost:3001/swagger.json')
})
