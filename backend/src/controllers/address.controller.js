// src/controllers/address.controller.js
const { Address } = require('../models');

/**
 * Get all addresses for the authenticated user.
 */
exports.getAddresses = async (req, res) => {
  try {
    const userId = req.user.userId;
    const addresses = await Address.findAll({
      where: { userId },
      order: [['created_at', 'ASC']]
    });
    return res.status(200).json({
      status: 'success',
      data: addresses
    });
  } catch (err) {
    console.error('getAddresses error:', err);
    return res.status(500).json({
      status: 'error',
      error: { message: 'Failed to retrieve addresses.' }
    });
  }
};

/**
 * Create a new address for the authenticated user.
 */
exports.createAddress = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { label, addressLine, area, city, pincode, latitude, longitude, isSelected } = req.body;

    if (!addressLine || !area || !city || !pincode) {
      return res.status(400).json({
        status: 'error',
        error: { message: 'Address line, area, city, and pincode are required fields.' }
      });
    }

    // Check if user has any existing addresses
    const count = await Address.count({ where: { userId } });
    const setAsSelected = count === 0 || isSelected === true || isSelected === 'true';

    // If set as selected, turn off isSelected for all other addresses
    if (setAsSelected) {
      await Address.update(
        { isSelected: false },
        { where: { userId } }
      );
    }

    const newAddress = await Address.create({
      userId,
      label: label || 'Home',
      addressLine,
      area,
      city,
      pincode,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      isSelected: setAsSelected
    });

    return res.status(201).json({
      status: 'success',
      data: newAddress
    });
  } catch (err) {
    console.error('createAddress error:', err);
    return res.status(500).json({
      status: 'error',
      error: { message: 'Failed to create address.' }
    });
  }
};

/**
 * Update an existing address.
 */
exports.updateAddress = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { addressId } = req.params;
    const { label, addressLine, area, city, pincode, latitude, longitude, isSelected } = req.body;

    const address = await Address.findOne({
      where: { addressId, userId }
    });

    if (!address) {
      return res.status(404).json({
        status: 'error',
        error: { message: 'Address not found or unauthorized.' }
      });
    }

    const setAsSelected = isSelected === true || isSelected === 'true';

    if (setAsSelected) {
      await Address.update(
        { isSelected: false },
        { where: { userId } }
      );
    }

    await address.update({
      label: label || address.label,
      addressLine: addressLine !== undefined ? addressLine : address.addressLine,
      area: area !== undefined ? area : address.area,
      city: city !== undefined ? city : address.city,
      pincode: pincode !== undefined ? pincode : address.pincode,
      latitude: latitude !== undefined ? (latitude ? parseFloat(latitude) : null) : address.latitude,
      longitude: longitude !== undefined ? (longitude ? parseFloat(longitude) : null) : address.longitude,
      isSelected: setAsSelected ? true : address.isSelected
    });

    return res.status(200).json({
      status: 'success',
      data: address
    });
  } catch (err) {
    console.error('updateAddress error:', err);
    return res.status(500).json({
      status: 'error',
      error: { message: 'Failed to update address.' }
    });
  }
};

/**
 * Delete an address.
 */
exports.deleteAddress = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { addressId } = req.params;

    const address = await Address.findOne({
      where: { addressId, userId }
    });

    if (!address) {
      return res.status(404).json({
        status: 'error',
        error: { message: 'Address not found or unauthorized.' }
      });
    }

    const wasSelected = address.isSelected;
    await address.destroy();

    // If we deleted the active address, select the next available address as active
    if (wasSelected) {
      const nextAddress = await Address.findOne({
        where: { userId },
        order: [['created_at', 'ASC']]
      });
      if (nextAddress) {
        await nextAddress.update({ isSelected: true });
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'Address deleted successfully.'
    });
  } catch (err) {
    console.error('deleteAddress error:', err);
    return res.status(500).json({
      status: 'error',
      error: { message: 'Failed to delete address.' }
    });
  }
};

/**
 * Select a specific address as the active address.
 */
exports.selectAddress = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { addressId } = req.params;

    const address = await Address.findOne({
      where: { addressId, userId }
    });

    if (!address) {
      return res.status(404).json({
        status: 'error',
        error: { message: 'Address not found or unauthorized.' }
      });
    }

    // Set all other user addresses to isSelected: false
    await Address.update(
      { isSelected: false },
      { where: { userId } }
    );

    // Set target address to isSelected: true
    await address.update({ isSelected: true });

    return res.status(200).json({
      status: 'success',
      data: address
    });
  } catch (err) {
    console.error('selectAddress error:', err);
    return res.status(500).json({
      status: 'error',
      error: { message: 'Failed to select address.' }
    });
  }
};
