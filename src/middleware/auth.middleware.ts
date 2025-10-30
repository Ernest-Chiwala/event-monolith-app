import { verifyToken } from '../utils/auth'

export const authMiddleware = (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.statusCode = 401
      res.end(JSON.stringify({ error: 'No token provided' }))
      return
    }

    const token = authHeader.split(' ')[1]
    const decoded = verifyToken(token)
    
    // Add user info to request
    req.user = decoded
    next()
  } catch (error) {
    res.statusCode = 401
    res.end(JSON.stringify({ error: 'Invalid token' }))
  }
}
