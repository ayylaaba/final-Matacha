import nodemailer from 'nodemailer';

// Create transporter (configure with your email service)
const transporter = nodemailer.createTransport({
  service: 'gmail', // or your email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendVerificationEmail = async (email, verificationCode) => {

  try {
    const frontendUrl = process.env.FRONTEND_URL || 'https://localhost';

    const verificationLink = `${frontendUrl}/verify-email?email=${encodeURIComponent(email)}`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify Your Email - M3A Dating App',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e11d48;">Welcome to M3A! 🎉</h2>
          <p>Thank you for registering. Please verify your email address to activate your account.</p>
          
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 18px; font-weight: bold; color: #e11d48;">
              Your verification code: <span style="font-size: 24px; letter-spacing: 3px;">${verificationCode}</span>
            </p>
          </div>
          
          <p>Or click the link below to verify:</p>
          <a href="${verificationLink}" 
             style="display: inline-block; background-color: #e11d48; color: white; 
                    padding: 12px 24px; text-decoration: none; border-radius: 6px; 
                    margin: 10px 0;">
            Verify Email Address
          </a>
          
          <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
            This code will expire in 24 hours. If you didn't create an account, please ignore this email.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Verification email sent to ${email}`);
  } catch (error) {
    console.error('❌ Error sending verification email:', error);
    throw error;
  }
};


export const sendPasswordResetEmail = async (email, resetToken) => {
  try {
    const frontendUrl = process.env.FRONTEND_URL || 'https://localhost';
    const resetLink = `${frontendUrl}/reset-password?email=${encodeURIComponent(email)}&token=${resetToken}`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Reset Your Password - M3A Dating App',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e11d48;">Password Reset Request</h2>
          <p>You requested to reset your password. Use the code below or click the link to reset your password.</p>
          
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 18px; font-weight: bold; color: #e11d48;">
              Your reset code: <span style="font-size: 24px; letter-spacing: 3px;">${resetToken}</span>
            </p>
          </div>
          
          <p>Or click the link below to reset your password:</p>
          <a href="${resetLink}" 
             style="display: inline-block; background-color: #e11d48; color: white; 
                    padding: 12px 24px; text-decoration: none; border-radius: 6px; 
                    margin: 10px 0;">
            Reset Password
          </a>
          
          <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
            This reset link will expire in 1 hour. If you didn't request a password reset, please ignore this email.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Password reset email sent to ${email}`);
  } catch (error) {
    console.error('❌ Error sending password reset email:', error);
    throw error;
  }
};