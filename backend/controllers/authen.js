import Models from "../models/Models.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { generateToken } from "../utils/jwt.js";
import { sendVerificationEmail } from "../utils/emailService.js";
import { sendPasswordResetEmail } from "../utils/emailService.js";

export const handeleRegister = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Comprehensive validation
    const validationErrors = [];

    // Username validation
    if (!username || username.trim().length < 3) {
      validationErrors.push('Username must be at least 3 characters long');
    }
    if (username && username.length > 20) {
      validationErrors.push('Username must be less than 20 characters');
    }
    if (username && !/^[a-zA-Z0-9_]+$/.test(username)) {
      validationErrors.push('Username can only contain letters, numbers, and underscores');
    }

    // Email validation
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      validationErrors.push('Please provide a valid email address');
    }

    // Password validation
    if (!password) {
      validationErrors.push('Password is required');
    } else {
      if (password.length < 8) {
        validationErrors.push('Password must be at least 8 characters long');
      }
      if (!/[A-Z]/.test(password)) {
        validationErrors.push('Password must contain at least one uppercase letter');
      }
      if (!/[a-z]/.test(password)) {
        validationErrors.push('Password must contain at least one lowercase letter');
      }
      if (!/\d/.test(password)) {
        validationErrors.push('Password must contain at least one number');
      }
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        validationErrors.push('Password must contain at least one special character');
      }
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: validationErrors
      });
    }

    // Check if email already exists
    const existingUsers = await Models.User.filter({ email: email.trim().toLowerCase() });
    if (existingUsers.length > 0) {
      return res.status(400).json({ 
        error: 'Email already exists',
        details: ['This email address is already registered']
      });
    }

    // Check if username already exists
    const existingUsernames = await Models.User.filter({ username: username.trim() });
    if (existingUsernames.length > 0) {
      return res.status(400).json({ 
        error: 'Username already taken',
        details: ['This username is already taken']
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Generate 6-digit code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set expiration (1 hour)
    const verificationCodeExpires = new Date();
    verificationCodeExpires.setHours(verificationCodeExpires.getHours() + 1);

    // Create user (unverified)
    const newUser = await Models.User.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      location: null,
      is_active: false,
      verification_code: verificationCode,
      verification_code_expires: verificationCodeExpires,
      is_verified: false,
      created_at: new Date()
    });

    // ✅ SEND REAL EMAIL
    const emailSent = await sendVerificationEmail(email, verificationCode);

    res.status(201).json({ 
      message: "User registered successfully. Check your email for verification code.",
      user: { 
        id: newUser.id, 
        email: newUser.email,
        username: newUser.username 
      },
      needsVerification: true
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Internal server error',
      details: ['An unexpected error occurred. Please try again.']
    });
  }
};

export const handleLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const token = req.cookies.access_token || req.headers.authorization?.replace("Bearer ", "");
    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      // Already logged in - redirect
      return res.status(200).json({ 
        message: "Already logged in", 
        redirect: true,
        redirectTo: "/",
        user: decoded 
      });
    }
  } catch (err) {
    // Token invalid, continue with login
  }

  // 1️⃣ Validate input
  if (!email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    // 2️⃣ Find the user by email
    const users = await Models.User.filter({ email });
    const user = users[0];

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // 🔥 CHECK IF USER IS HIDDEN/BANNED
    if (user.is_hidden) {
      return res.status(403).json({
        message:
          "Account suspended due to multiple reports. Please contact support.",
      });
    }
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // 3️⃣ Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    console.log("before");
    // 4️⃣ Generate JWT token
    const token = generateToken(user);
    // 5️⃣ Set cookie (secure in production)
    res.cookie("access_token", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    // 6️⃣ Send response without password
    res.status(200).json({
      message: "Login successful",
      token,
      user,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const handleLogout = async (req, res) => {
  try {
    // 🧹 Clear JWT cookie if it exists
    res.clearCookie("access_token", {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
    });

    // ✅ Respond to frontend
    return res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

// Add to your authentication controller
export const verifyEmail = async (req, res) => {
  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({ error: "Email and verification code are required" });
  }

  const users = await Models.User.filter({ email: email });
  if (users.length === 0) {
    return res.status(400).json({ error: "User not found" });
  }

  const user = users[0];

  // Check if code matches and hasn't expired
  if (user.verification_code !== code) {
    return res.status(400).json({ error: "Invalid verification code" });
  }

  if (new Date() > new Date(user.verification_code_expires)) {
    return res.status(400).json({ error: "Verification code has expired" });
  }

  // Update user as verified
  await Models.User.updateById(user.id, {
    is_verified: true,
    is_active: true,
    verification_code: null,
    verification_code_expires: null
  });

  res.json({ 
    message: "Email verified successfully! You can now login.",
    verified: true 
  });
};

// Request password reset
export const requestPasswordReset = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    // Find user by email
    const users = await Models.User.filter({ email });
    if (users.length === 0) {
      // Don't reveal if email exists for security
      return res.json({ 
        message: "If an account with that email exists, a reset link has been sent." 
      });
    }

    const user = users[0];

    // Generate reset token (6-digit code)
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const resetTokenExpires = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    // Save reset token to user
    await Models.User.updateById(user.id, {
      reset_token: resetToken,
      reset_token_expires: resetTokenExpires
    });

    // Send reset email
    await sendPasswordResetEmail(email, resetToken);
    res.json({ 
      message: "If an account with that email exists, a reset link has been sent." 
    });

  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Reset password with token
export const resetPassword = async (req, res) => {
  const { email, token, newPassword } = req.body;

  if (!email || !token || !newPassword) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    // Find user
    const users = await Models.User.filter({ email });
    if (users.length === 0) {
      return res.status(400).json({ error: "Invalid reset token" });
    }

    const user = users[0];

    // Check if token matches and hasn't expired
    if (user.reset_token !== token) {
      return res.status(400).json({ error: "Invalid reset token" });
    }

    if (new Date() > new Date(user.reset_token_expires)) {
      return res.status(400).json({ error: "Reset token has expired" });
    }

    // Validate new password
    if (newPassword.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters long" });
    }
    if (!/[A-Z]/.test(newPassword)) {
      return res.status(400).json({ error: "Password must contain at least one uppercase letter" });
    }
    if (!/[a-z]/.test(newPassword)) {
      return res.status(400).json({ error: "Password must contain at least one lowercase letter" });
    }
    if (!/\d/.test(newPassword)) {
      return res.status(400).json({ error: "Password must contain at least one number" });
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
      return res.status(400).json({ error: "Password must contain at least one special character" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update user password and clear reset token
    await Models.User.updateById(user.id, {
      password: hashedPassword,
      reset_token: null,
      reset_token_expires: null
    });

    res.json({ 
      message: "Password reset successfully! You can now login with your new password." 
    });

  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};