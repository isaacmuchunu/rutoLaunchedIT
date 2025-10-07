const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  // Send notification email
  async sendNotificationEmail(notification) {
    try {
      if (!notification.recipient.email) {
        console.log('No email address for recipient');
        return;
      }

      const mailOptions = {
        from: process.env.FROM_EMAIL || 'noreply@rutolaunchedit.com',
        to: notification.recipient.email,
        subject: notification.title,
        html: this.buildNotificationHTML(notification),
        text: this.buildNotificationText(notification)
      };

      const info = await this.transporter.sendMail(mailOptions);

      // Mark as sent
      notification.emailSent = true;
      notification.emailSentAt = new Date();
      await notification.save();

      console.log('Notification email sent:', info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending notification email:', error);
      throw error;
    }
  }

  // Send welcome email
  async sendWelcomeEmail(user) {
    try {
      const mailOptions = {
        from: process.env.FROM_EMAIL || 'noreply@rutolaunchedit.com',
        to: user.email,
        subject: 'Welcome to Ruto Launched IT!',
        html: this.buildWelcomeHTML(user),
        text: this.buildWelcomeText(user)
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Welcome email sent:', info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw error;
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(user, resetToken) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

      const mailOptions = {
        from: process.env.FROM_EMAIL || 'noreply@rutolaunchedit.com',
        to: user.email,
        subject: 'Password Reset Request',
        html: this.buildPasswordResetHTML(user, resetUrl),
        text: this.buildPasswordResetText(user, resetUrl)
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Password reset email sent:', info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw error;
    }
  }

  // Send bulk notifications
  async sendBulkNotifications(notifications) {
    const promises = notifications.map(notification =>
      this.sendNotificationEmail(notification)
    );

    return Promise.allSettled(promises);
  }

  // Build notification HTML
  buildNotificationHTML(notification) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${notification.title}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f8f9fa; }
            .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
            .button { display: inline-block; padding: 10px 20px; background: #2563eb; color: white; text-decoration: none; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Ruto Launched IT</h1>
            </div>
            <div class="content">
              <h2>${notification.title}</h2>
              <p>${notification.message}</p>
              ${notification.relatedPromise ? `
                <p>
                  <a href="${process.env.FRONTEND_URL}/promises/${notification.relatedPromise._id}" class="button">
                    View Promise
                  </a>
                </p>
              ` : ''}
            </div>
            <div class="footer">
              <p>You received this email because you are subscribed to updates.</p>
              <p><a href="${process.env.FRONTEND_URL}/settings/notifications">Manage Notifications</a></p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  // Build notification text
  buildNotificationText(notification) {
    return `
Ruto Launched IT

${notification.title}

${notification.message}

${notification.relatedPromise ?
  `View Promise: ${process.env.FRONTEND_URL}/promises/${notification.relatedPromise._id}` : ''}

You received this email because you are subscribed to updates.
Manage your notifications: ${process.env.FRONTEND_URL}/settings/notifications
    `.trim();
  }

  // Build welcome HTML
  buildWelcomeHTML(user) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Welcome to Ruto Launched IT</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f8f9fa; }
            .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
            .button { display: inline-block; padding: 10px 20px; background: #2563eb; color: white; text-decoration: none; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Ruto Launched IT!</h1>
            </div>
            <div class="content">
              <h2>Hello ${user.username}!</h2>
              <p>Thank you for joining Ruto Launched IT. We're excited to have you as part of our community tracking political promises.</p>
              <p>Here's what you can do:</p>
              <ul>
                <li>Browse and track political promises</li>
                <li>Vote on promise fulfillment</li>
                <li>Contribute evidence and comments</li>
                <li>Subscribe to updates</li>
              </ul>
              <p>
                <a href="${process.env.FRONTEND_URL}/promises" class="button">
                  Start Exploring
                </a>
              </p>
            </div>
            <div class="footer">
              <p>Need help? Contact us at support@rutolaunchedit.com</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  // Build welcome text
  buildWelcomeText(user) {
    return `
Welcome to Ruto Launched IT!

Hello ${user.username}!

Thank you for joining Ruto Launched IT. We're excited to have you as part of our community tracking political promises.

Here's what you can do:
- Browse and track political promises
- Vote on promise fulfillment
- Contribute evidence and comments
- Subscribe to updates

Start exploring: ${process.env.FRONTEND_URL}/promises

Need help? Contact us at support@rutolaunchedit.com
    `.trim();
  }

  // Build password reset HTML
  buildPasswordResetHTML(user, resetUrl) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Password Reset</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f8f9fa; }
            .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
            .button { display: inline-block; padding: 10px 20px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <p>Hello ${user.username},</p>
              <p>You requested a password reset for your Ruto Launched IT account.</p>
              <p>Please click the button below to reset your password:</p>
              <p>
                <a href="${resetUrl}" class="button">
                  Reset Password
                </a>
              </p>
              <p>This link will expire in 1 hour.</p>
              <p>If you didn't request this reset, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>For security reasons, this link can only be used once.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  // Build password reset text
  buildPasswordResetText(user, resetUrl) {
    return `
Password Reset Request

Hello ${user.username},

You requested a password reset for your Ruto Launched IT account.

Please visit this link to reset your password:
${resetUrl}

This link will expire in 1 hour.

If you didn't request this reset, please ignore this email.

For security reasons, this link can only be used once.
    `.trim();
  }
}

module.exports = new EmailService();