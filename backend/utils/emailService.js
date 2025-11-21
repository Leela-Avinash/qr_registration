const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email with QR code
const sendQRCodeEmail = async (toEmail, userName, eventName, qrCodeImage) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"Event Registration System" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `Registration Approved - ${eventName}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Registration Approved!</h2>
          <p>Dear ${userName},</p>
          <p>Your registration for <strong>${eventName}</strong> has been approved.</p>
          <p>Please find your QR code below. You can either print it or show it on your mobile device at the event venue.</p>
          <div style="text-align: center; margin: 30px 0;">
            <img src="${qrCodeImage}" alt="QR Code" style="max-width: 300px;" />
          </div>
          <p><strong>Important:</strong> Please keep this QR code safe and present it at the event entrance.</p>
          <p>Looking forward to seeing you at the event!</p>
          <hr style="margin: 30px 0;" />
          <p style="font-size: 12px; color: #666;">This is an automated email. Please do not reply.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Error sending email: ' + error.message);
  }
};

// Send registration confirmation email
const sendRegistrationConfirmation = async (toEmail, userName, eventName) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"Event Registration System" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `Registration Received - ${eventName}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Registration Received!</h2>
          <p>Dear ${userName},</p>
          <p>Thank you for registering for <strong>${eventName}</strong>.</p>
          <p>Your registration is currently pending approval. You will receive your QR code once your registration is approved by the event coordinator.</p>
          <p>Please check your email regularly for updates.</p>
          <hr style="margin: 30px 0;" />
          <p style="font-size: 12px; color: #666;">This is an automated email. Please do not reply.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendQRCodeEmail,
  sendRegistrationConfirmation
};
