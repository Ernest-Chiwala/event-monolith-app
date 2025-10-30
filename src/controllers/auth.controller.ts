import { PrismaClient } from '@prisma/client'
import { hashPassword, comparePassword, generateToken } from '../utils/auth'
const { emailService } = require('../services/email.service')

const prisma = new PrismaClient()

export const authController = {
  register: async (body: { email: string; password: string; role?: string }) => {
    const { email, password, role = 'ATTENDEE' } = body

    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      throw new Error('User already exists')
    }

    const hashedPassword = await hashPassword(password)
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: role as any
      }
    })

    // Send welcome email
    emailService.sendWelcomeEmail(user.email, user.email.split('@')[0])
      .then((result: any) => {
        if (result.success) {
          console.log('Welcome email sent successfully')
        }
      })

    const token = generateToken(user.id, user.email, user.role)

    return {
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    }
  },

  login: async (body: { email: string; password: string }) => {
    const { email, password } = body

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      throw new Error('Invalid email or password')
    }

    const isValidPassword = await comparePassword(password, user.password)
    
    if (!isValidPassword) {
      throw new Error('Invalid email or password')
    }

    const token = generateToken(user.id, user.email, user.role)

    return {
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    }
  }
}
