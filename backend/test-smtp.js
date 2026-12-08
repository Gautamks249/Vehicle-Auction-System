const nodemailer = require('nodemailer');
require('dotenv').config();

(async () => {
  try {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const secure = process.env.SMTP_SECURE === 'true';

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    console.log('Verifying SMTP connection...');
    await transporter.verify();
    console.log('SMTP connection OK');

    const to = process.env.EMAIL_TEST_RECIPIENT || process.env.EMAIL_FROM;
    if (!to) {
      throw new Error('No recipient configured. Set EMAIL_TEST_RECIPIENT or EMAIL_FROM in .env');
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject: 'Vehicle Auction System - SMTP Test',
      text: `This is a test email from Vehicle Auction System (sent at ${new Date().toISOString()}). If you receive this, SMTP is working.`
    });

    console.log('Message sent:', info.messageId || info.response);
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log('Preview URL:', preview);
  } catch (err) {
    console.error('SMTP test failed:');
    console.error(err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
})();