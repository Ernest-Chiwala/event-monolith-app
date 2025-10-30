"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer = require('nodemailer');
// Create a test account first, then create transporter
async function createEmailTransporter() {
    try {
        // Create a test account (Ethereal provides this automatically)
        const testAccount = await nodemailer.createTestAccount();
        console.log('Ethereal email created:');
        console.log('Email:', testAccount.user);
        console.log('Password:', testAccount.pass);
        // Create transporter using test account
        const transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });
        return transporter;
    }
    catch (error) {
        console.log('Using fallback email config');
        // Fallback configuration
        return nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: 'test@ethereal.email',
                pass: 'test123'
            }
        });
    }
}
const emailService = {
    // Send welcome email to new users
    sendWelcomeEmail: async (to, username) => {
        try {
            const transporter = await createEmailTransporter();
            const mailOptions = {
                from: '"Event Management System" <noreply@events.com>',
                to: to,
                subject: 'Welcome to Event Management System! 🎉',
                text: 'Hello ' + username + ', Welcome to our event management system!',
                html: '<div style=\"font-family: Arial, sans-serif;\"><h1>Welcome to Event Management System!</h1><p>Hello <strong>' + username + '</strong>, your account was created successfully!</p></div>'
            };
            const info = await transporter.sendMail(mailOptions);
            console.log('✅ Welcome email sent to:', to);
            console.log('📧 Message ID:', info.messageId);
            console.log('🔗 Preview URL:', nodemailer.getTestMessageUrl(info));
            return {
                success: true,
                messageId: info.messageId,
                previewUrl: nodemailer.getTestMessageUrl(info)
            };
        }
        catch (error) {
            console.error('❌ Email error:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }
};
module.exports = { emailService };
//# sourceMappingURL=email.service.js.map