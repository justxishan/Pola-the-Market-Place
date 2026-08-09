const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.provider = process.env.EMAIL_PROVIDER || 'mock';
    this.transporter = this._initializeTransporter();
  }

  _initializeTransporter() {
    if (this.provider === 'mock') {
      // Mock transporter for development (Logs to console)
      return {
        sendMail: async (mailOptions) => {
          console.log('\n=== MOCK EMAIL SENT ===');
          console.log(`To: ${mailOptions.to}`);
          console.log(`Subject: ${mailOptions.subject}`);
          console.log(`Body: ${mailOptions.html || mailOptions.text}`);
          console.log('=======================\n');
          return { messageId: 'mock-id-12345' };
        }
      };
    }

    // SMTP Configuration (Gmail, SendGrid, SES, etc.)
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async sendEmail({ to, subject, html, text }) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || '"Pola Admin" <noreply@pola.lk>',
        to,
        subject,
        html,
        text
      };

      const info = await this.transporter.sendMail(mailOptions);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Email Gateway Error:', error);
      throw new Error('Failed to send email');
    }
  }
}

module.exports = new EmailService();