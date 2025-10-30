console.log('🔧 Starting Server with Swagger Documentation...')

import { createServer } from 'http'
import { PrismaClient } from '@prisma/client'
import swaggerUi from 'swagger-ui-express'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const swaggerDocument = require('./swagger.json')

const prisma = new PrismaClient()

// Create HTTP server
const server = createServer(async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  
  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.statusCode = 200
    res.end()
    return
  }

  try {
    const url = new URL(req.url, 'http://localhost:3001')
    const pathname = url.pathname
    
    // Swagger UI endpoint
    if (pathname === '/api-docs') {
      res.setHeader('Content-Type', 'text/html')
      res.end(
        <!DOCTYPE html>
        <html>
          <head>
            <title>Event Management API Documentation</title>
            <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@3/swagger-ui.css" />
          </head>
          <body>
            <div id="swagger-ui"></div>
            <script src="https://unpkg.com/swagger-ui-dist@3/swagger-ui-bundle.js"></script>
            <script>
              SwaggerUIBundle({
                url: '/swagger.json',
                dom_id: '#swagger-ui',
                presets: [
                  SwaggerUIBundle.presets.apis,
                  SwaggerUIBundle.presets.auth
                ],
                layout: "BaseLayout"
              })
            </script>
          </body>
        </html>
      )
      return
    }

    // Swagger JSON endpoint
    if (pathname === '/swagger.json') {
      const swaggerSpec = {
        openapi: '3.0.0',
        info: {
          title: 'Event Management API',
          version: '1.0.0',
          description: 'Complete Event Management System with Authentication, User Roles, and Real-time Features'
        },
        servers: [
          {
            url: 'http://localhost:3001',
            description: 'Development server'
          }
        ],
        paths: {
          '/': {
            get: {
              summary: 'Get API status',
              responses: {
                '200': {
                  description: 'API is running',
                  content: {
                    'application/json': {
                      example: {
                        message: '🎉 Event Management API is running!',
                        status: 'Working'
                      }
                    }
                  }
                }
              }
            }
          },
          '/health': {
            get: {
              summary: 'Health check',
              responses: {
                '200': {
                  description: 'Service is healthy',
                  content: {
                    'application/json': {
                      example: {
                        status: '✅ Healthy'
                      }
                    }
                  }
                }
              }
            }
          },
          '/events': {
            get: {
              summary: 'Get all events',
              responses: {
                '200': {
                  description: 'List of events',
                  content: {
                    'application/json': {
                      example: [
                        {
                          id: 'uuid',
                          title: 'Event Title',
                          description: 'Event Description',
                          location: 'Event Location'
                        }
                      ]
                    }
                  }
                }
              }
            }
          },
          '/auth/register': {
            post: {
              summary: 'Register a new user',
              requestBody: {
                required: true,
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        email: { type: 'string', example: 'user@example.com' },
                        password: { type: 'string', example: 'password123' },
                        role: { type: 'string', example: 'ATTENDEE' }
                      }
                    }
                  }
                }
              },
              responses: {
                '200': {
                  description: 'User registered successfully',
                  content: {
                    'application/json': {
                      example: {
                        message: 'User registered successfully',
                        user: {
                          id: 'uuid',
                          email: 'user@example.com',
                          role: 'ATTENDEE'
                        },
                        token: 'jwt-token'
                      }
                    }
                  }
                }
              }
            }
          },
          '/auth/login': {
            post: {
              summary: 'Login user',
              requestBody: {
                required: true,
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        email: { type: 'string', example: 'user@example.com' },
                        password: { type: 'string', example: 'password123' }
                      }
                    }
                  }
                }
              },
              responses: {
                '200': {
                  description: 'Login successful',
                  content: {
                    'application/json': {
                      example: {
                        message: 'Login successful',
                        user: {
                          id: 'uuid',
                          email: 'user@example.com',
                          role: 'ATTENDEE'
                        },
                        token: 'jwt-token'
                      }
                    }
                  }
                }
              }
            }
          }
        },
        components: {
          securitySchemes: {
            bearerAuth: {
              type: 'http',
              scheme: 'bearer',
              bearerFormat: 'JWT'
            }
          }
        }
      }
      
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(swaggerSpec))
      return
    }

    // Your existing route handlers here (same as simple-test-server.js)
    if (req.method === 'GET' && pathname === '/') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({
        message: '🎉 Event Management API is running!',
        status: 'Working with Swagger Docs',
        docs: '/api-docs'
      }))
      return
    }

    if (req.method === 'GET' && pathname === '/health') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({
        status: '✅ Healthy',
        documentation: 'Visit /api-docs for API documentation'
      }))
      return
    }

    // ... (include all your existing route handlers from simple-test-server.js)

    res.statusCode = 404
    res.end(JSON.stringify({ error: 'Route not found' }))
    
  } catch (error) {
    console.log('Server error:', error)
    res.statusCode = 500
    res.end(JSON.stringify({ error: 'Internal server error' }))
  }
})

server.listen(3001, () => {
  console.log('🚀 Server with Swagger Docs running on http://localhost:3001')
  console.log('📚 API Documentation: http://localhost:3001/api-docs')
  console.log('📝 Swagger JSON: http://localhost:3001/swagger.json')
})
