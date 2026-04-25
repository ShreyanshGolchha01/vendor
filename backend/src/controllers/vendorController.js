const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

// Get all vendors
const getAllVendors = async (req, res) => {
  try {
    const vendors = await prisma.vendor.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get vendor by ID
const getVendorById = async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = Number(id);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return res.status(400).json({ message: 'Invalid vendor id' });
    }

    if (req.user.role === 'vendor') {
      const ownVendor = await prisma.vendor.findFirst({ where: { userId: req.user.id } });
      if (!ownVendor || ownVendor.id !== parsedId) {
        return res.status(403).json({ message: 'Access denied to this vendor profile' });
      }
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id: parsedId },
    });

    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.json(vendor);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new vendor
const createVendor = async (req, res) => {
  try {
    const { userId, name, email, phone, password, companyName, gstNumber, address, city } = req.body;

    let resolvedUserId = null;

    if (userId !== undefined && userId !== null && userId !== '') {
      const parsedUserId = Number(userId);
      if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
        return res.status(400).json({ message: 'Invalid userId' });
      }

      const existingUser = await prisma.user.findUnique({ where: { id: parsedUserId } });
      if (!existingUser) {
        return res.status(400).json({ message: 'User not found' });
      }

      if (existingUser.role !== 'vendor') {
        return res.status(400).json({ message: 'Selected user must have vendor role' });
      }

      resolvedUserId = parsedUserId;
    } else {
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'name, email and password are required' });
      }

      const existingByEmail = await prisma.user.findUnique({ where: { email } });
      if (existingByEmail) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const createdUser = await prisma.user.create({
        data: {
          name,
          email,
          phone,
          role: 'vendor',
          passwordHash,
        },
      });

      resolvedUserId = createdUser.id;
    }

    const existingVendor = await prisma.vendor.findFirst({
      where: { userId: resolvedUserId },
    });

    if (existingVendor) {
      return res.status(400).json({ message: 'Vendor profile already exists for this user' });
    }

    const vendor = await prisma.vendor.create({
      data: {
        userId: resolvedUserId,
        companyName,
        gstNumber,
        address,
        city,
        status: 'Active',
      },
    });

    res.status(201).json({
      message: 'Vendor created successfully',
      vendor,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update vendor status
const updateVendorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const vendor = await prisma.vendor.update({
      where: { id: parseInt(id) },
      data: { status },
    });

    res.json({
      message: 'Vendor updated successfully',
      vendor,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllVendors,
  getVendorById,
  createVendor,
  updateVendorStatus,
};