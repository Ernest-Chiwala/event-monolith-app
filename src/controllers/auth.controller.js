"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const client_1 = require("@prisma/client");
const auth_1 = require("../utils/auth");
const { emailService } = require('../services/email.service');
const prisma = new client_1.PrismaClient();
exports.authController = {
    register: async (body) => {
        const { email, password, role = 'ATTENDEE' } = body;
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });
        if (existingUser) {
            throw new Error('User already exists');
        }
        const hashedPassword = await (0, auth_1.hashPassword)(password);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                role: role
            }
        });
        // Send welcome email
        emailService.sendWelcomeEmail(user.email, user.email.split('@')[0])
            .then((result) => {
            if (result.success) {
                console.log('Welcome email sent successfully');
            }
        });
        const token = (0, auth_1.generateToken)(user.id, user.email, user.role);
        return {
            message: 'User registered successfully',
            user: {
                id: user.id,
                email: user.email,
                role: user.role
            },
            token
        };
    },
    login: async (body) => {
        const { email, password } = body;
        const user = await prisma.user.findUnique({
            where: { email }
        });
        if (!user) {
            throw new Error('Invalid email or password');
        }
        const isValidPassword = await (0, auth_1.comparePassword)(password, user.password);
        if (!isValidPassword) {
            throw new Error('Invalid email or password');
        }
        const token = (0, auth_1.generateToken)(user.id, user.email, user.role);
        return {
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                role: user.role
            },
            token
        };
    }
};
//# sourceMappingURL=auth.controller.js.map