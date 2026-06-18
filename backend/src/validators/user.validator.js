// src/validators/user.validator.js
const Joi = require('joi');

const updateMe = {
  body: Joi.object({
    username: Joi.string().alphanum().min(3).max(30),
    email: Joi.string().email(),
    firstName: Joi.string().max(100).allow('', null),
    lastName: Joi.string().max(100).allow('', null),
    phone: Joi.string().max(20).allow('', null),
    bio: Joi.string().allow('', null),
    aboutMe: Joi.string().allow('', null),
    profession: Joi.string().max(100).allow('', null),
    serviceCategory: Joi.string().max(100).allow('', null),
    skills: Joi.string().max(500).allow('', null),
    experience: Joi.string().max(100).allow('', null),
    languagesKnown: Joi.string().max(255).allow('', null),
    serviceCharges: Joi.string().max(100).allow('', null),
    serviceArea: Joi.string().max(255).allow('', null),
    address: Joi.string().allow('', null),
    idProofUrl: Joi.string().max(500).allow('', null),
    role: Joi.string().valid('steward', 'patron', 'service_partner').allow('', null),
    isVerified: Joi.boolean().allow('', null)
  })
};

module.exports = {
  updateMe
};
