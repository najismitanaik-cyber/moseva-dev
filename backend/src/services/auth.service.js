// src/services/auth.service.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const firebaseConfig = require('../config/firebase');
const emailService = require('./email.service'); // placeholder, can be a noop for now

class AuthService {
  constructor() {}

  // Helper to generate access token
  generateAccessToken(user) {
    return jwt.sign(
      { userId: user.userId, email: user.email, role: user.role },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m' }
    );
  }


  // Helper to generate raw refresh token
  generateRefreshToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  async register(userData) {
    const existing = await User.findOne({ where: { email: userData.email } });
    if (existing) {
      throw new ApiError(409, 'EMAIL_EXISTS', 'Email already registered');
    }
    const existingUsername = await User.findOne({ where: { username: userData.username } });
    if (existingUsername) {
      throw new ApiError(409, 'USERNAME_EXISTS', 'Username is already taken');
    }
    const user = await User.create({
      ...userData,
      passwordHash: userData.password, // will be hashed by model hook
      authProvider: 'local'
    });
    const tokens = await this.generateTokens(user);
    // Send verification email (noop in local dev)
    if (emailService && typeof emailService.sendVerificationEmail === 'function') {
      await emailService.sendVerificationEmail(user.email, user.userId);
    }
    return { user, ...tokens };
  }

  async login(identifier, password) {
    const { Op } = require('sequelize');
    const user = await User.findOne({
      where: {
        [Op.or]: [
          { email: identifier },
          { phone: identifier },
          { username: identifier }
        ]
      }
    });
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email, phone, or password');
    }
    if (!user.isActive) {
      throw new ApiError(403, 'USER_INACTIVE', 'Account is deactivated');
    }
    const tokens = await this.generateTokens(user);
    return { user, ...tokens };
  }


  async googleLogin(idToken, role = 'patron') {
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    let payload;

    try {
      const ticket = await client.verifyIdToken({
        idToken,
        audience: [
          process.env.GOOGLE_CLIENT_ID,
          '26546701853-9jmaakb13lvud8jdmkv36cfruk9e9edf.apps.googleusercontent.com'
                  ].filter(Boolean),
      });
      payload = ticket.getPayload();
    } catch (err) {
      logger.error('Google token verification failed:', err);
      throw new ApiError(401, 'GOOGLE_AUTH_FAILED', 'Google token verification failed. Please try again.');
    }

    const { sub: googleId, email, name, picture, email_verified } = payload;

    let user = await User.findOne({ where: { email } });
    
    if (user) {
      // If existing user logged in via Google, update their Google ID if not set
      if (!user.googleId) {
        await user.update({ googleId, authProvider: 'google' });
      }
      // Update avatar if they don't have one
      if (!user.avatarUrl && picture) {
        await user.update({ avatarUrl: picture });
      }
    } else {
      // Create a new user from Google profile
      const username = `user_${crypto.randomBytes(4).toString('hex')}`;
      user = await User.create({
        username,
        email,
        passwordHash: crypto.randomBytes(16).toString('hex'), // Random password for Google users
        role,
        firstName: name ? name.split(' ')[0] : null,
        lastName: name ? name.split(' ').slice(1).join(' ') : null,
        avatarUrl: picture,
        isVerified: !!email_verified,
        authProvider: 'google',
        googleId
      });
    }

    if (!user.isActive) {
      throw new ApiError(403, 'USER_INACTIVE', 'Account is deactivated');
    }

    const tokens = await this.generateTokens(user);
    return { user, ...tokens };
  }

  async firebaseLogin(idToken, role = 'patron') {
    let payload;

    try {
      payload = await firebaseConfig.admin.auth().verifyIdToken(idToken);
    } catch (err) {
      logger.error('Firebase token verification error:', err);
      throw new ApiError(401, 'GOOGLE_AUTH_FAILED', 'Firebase token verification failed. Please try again.');
    }

    const uid = payload.uid;
    const email = payload.email;
    const phoneNumber = payload.phone_number;
    const name = payload.name || payload.displayName;
    const picture = payload.picture;
    const emailVerified = payload.email_verified;
    const provider = payload.firebase?.sign_in_provider || 'google.com';

    let user;

    if (provider === 'phone' || phoneNumber) {
      // Phone Authentication path
      user = await User.findOne({ where: { phone: phoneNumber } });
      
      if (!user) {
        // Create new phone-based user. Generate a placeholder email because of PostgreSQL constraint.
        const cleanPhone = phoneNumber.replace('+', '');
        const placeholderEmail = `phone_${cleanPhone}@moseva.in`;
        const username = `user_${cleanPhone}_${crypto.randomBytes(2).toString('hex')}`;
        
        user = await User.create({
          username,
          email: placeholderEmail,
          phone: phoneNumber,
          passwordHash: crypto.randomBytes(16).toString('hex'), // Random password
          role,
          firstName: name ? name.split(' ')[0] : 'Phone',
          lastName: name ? name.split(' ').slice(1).join(' ') : 'User',
          avatarUrl: picture || null,
          isVerified: true, // Phone verified by Firebase OTP
          authProvider: 'google',
          googleId: uid
        });
      }
    } else {
      // Google Authentication path (uses email)
      user = await User.findOne({ where: { email } });

      if (user) {
        // Update googleId if not set
        if (!user.googleId) {
          await user.update({ googleId: uid, authProvider: 'google' });
        }
        if (!user.avatarUrl && picture) {
          await user.update({ avatarUrl: picture });
        }
      } else {
        // Create a new user from Google profile
        const username = `user_${crypto.randomBytes(4).toString('hex')}`;
        user = await User.create({
          username,
          email,
          passwordHash: crypto.randomBytes(16).toString('hex'),
          role,
          firstName: name ? name.split(' ')[0] : null,
          lastName: name ? name.split(' ').slice(1).join(' ') : null,
          avatarUrl: picture,
          isVerified: !!emailVerified,
          authProvider: 'google',
          googleId: uid
        });
      }
    }

    if (!user.isActive) {
      throw new ApiError(403, 'USER_INACTIVE', 'Account is deactivated');
    }

    const tokens = await this.generateTokens(user);
    return { user, ...tokens };
  }

  async generateTokens(user) {
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken();
    const hashed = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await RefreshToken.create({
      userId: user.userId,
      tokenHash: hashed,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      createdIp: null // optional
    });
    return { accessToken, refreshToken };
  }

  async refresh(refreshToken) {
    if (!refreshToken) {
      throw new ApiError(400, 'NO_REFRESH_TOKEN', 'Refresh token is required');
    }
    const hashed = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const tokenRecord = await RefreshToken.findOne({
      where: { 
        tokenHash: hashed, 
        isRevoked: false, 
        expiresAt: { [require('sequelize').Op.gt]: new Date() } 
      },
      include: [{ model: User, as: 'user' }]
    });
    if (!tokenRecord || !tokenRecord.user) {
      throw new ApiError(401, 'INVALID_TOKEN', 'Invalid or expired refresh token');
    }
    const accessToken = this.generateAccessToken(tokenRecord.user);
    return { accessToken };
  }

  async logout(refreshToken) {
    if (!refreshToken) return;
    const hashed = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await RefreshToken.update({ isRevoked: true }, { where: { tokenHash: hashed } });
  }
}

module.exports = new AuthService();
