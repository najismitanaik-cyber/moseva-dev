// src/models/User.js
const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  userId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    field: 'user_id'
  },
  username: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255),
    unique: true,
    allowNull: false,
    validate: { isEmail: true }
  },
  passwordHash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'password_hash'
  },
  role: {
    type: DataTypes.ENUM('superadmin', 'admin', 'steward', 'patron', 'service_partner'),
    defaultValue: 'patron',
    allowNull: false
  },
  firstName: { type: DataTypes.STRING(100), field: 'first_name' },
  lastName: { type: DataTypes.STRING(100), field: 'last_name' },
  phone: { type: DataTypes.STRING(20) },
  avatarUrl: { type: DataTypes.STRING(500), field: 'avatar_url' },
  bio: { type: DataTypes.TEXT },
  aboutMe: { type: DataTypes.TEXT, field: 'about_me' },
  profession: { type: DataTypes.STRING(100) },
  serviceCategory: { type: DataTypes.STRING(100), field: 'service_category' },
  skills: { type: DataTypes.STRING(500), field: 'skills' },
  experience: { type: DataTypes.STRING(100), field: 'experience' },
  languagesKnown: { type: DataTypes.STRING(255), field: 'languages_known' },
  serviceCharges: { type: DataTypes.STRING(100), field: 'service_charges' },
  serviceArea: { type: DataTypes.STRING(255), field: 'service_area' },
  address: { type: DataTypes.TEXT, field: 'address' },
  idProofUrl: { type: DataTypes.STRING(500), field: 'id_proof_url' },
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_verified' },
  verificationStatus: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending',
    field: 'verification_status',
    allowNull: false
  },
  verifiedBy: {
    type: DataTypes.UUID,
    field: 'verified_by',
    allowNull: true
  },
  verifiedAt: {
    type: DataTypes.DATE,
    field: 'verified_at',
    allowNull: true
  },
  rejectionReason: {
    type: DataTypes.TEXT,
    field: 'rejection_reason',
    allowNull: true
  },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  authProvider: {
    type: DataTypes.ENUM('local', 'google'),
    defaultValue: 'local',
    field: 'auth_provider'
  },
  googleId: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'google_id'
  }
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  hooks: {
    beforeCreate: async (user) => {
      if (user.passwordHash) {
        user.passwordHash = await bcrypt.hash(user.passwordHash, 12);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('passwordHash')) {
        user.passwordHash = await bcrypt.hash(user.passwordHash, 12);
      }
    }
  }
});

User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.passwordHash;
  return values;
};

User.prototype.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

module.exports = User;
