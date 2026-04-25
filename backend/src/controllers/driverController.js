const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

const getDriverProfileByUser = async (userId) =>
  prisma.driver.findFirst({ where: { userId } });

// Get all drivers
const getAllDrivers = async (req, res) => {
  try {
    const drivers = await prisma.driver.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        _count: { select: { shipments: true } },
      },
    });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get driver by ID
const getDriverById = async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = Number(id);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return res.status(400).json({ message: 'Invalid driver id' });
    }

    if (req.user.role === 'driver') {
      const selfDriver = await getDriverProfileByUser(req.user.id);
      if (!selfDriver || selfDriver.id !== parsedId) {
        return res.status(403).json({ message: 'Access denied to this driver profile' });
      }
    }

    const driver = await prisma.driver.findUnique({
      where: { id: parsedId },
    });

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new driver
const createDriver = async (req, res) => {
  try {
    const { userId, name, email, phone, password, licenseNumber } = req.body;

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

      if (existingUser.role !== 'driver') {
        return res.status(400).json({ message: 'Selected user must have driver role' });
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
          role: 'driver',
          passwordHash,
        },
      });

      resolvedUserId = createdUser.id;
    }

    const existingDriver = await prisma.driver.findFirst({
      where: { userId: resolvedUserId },
    });

    if (existingDriver) {
      return res.status(400).json({ message: 'Driver profile already exists for this user' });
    }

    const driver = await prisma.driver.create({
      data: {
        userId: resolvedUserId,
        licenseNumber,
        isAvailable: true,
        status: 'Available',
      },
    });

    res.status(201).json({
      message: 'Driver created successfully',
      driver,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update driver status
const updateDriverStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, isAvailable, currentLat, currentLng } = req.body;

    const parsedId = Number(id);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return res.status(400).json({ message: 'Invalid driver id' });
    }

    if (req.user.role === 'driver') {
      const selfDriver = await getDriverProfileByUser(req.user.id);
      if (!selfDriver || selfDriver.id !== parsedId) {
        return res.status(403).json({ message: 'You can update only your own profile' });
      }
    }

    const driver = await prisma.driver.update({
      where: { id: parsedId },
      data: {
        ...(status && { status }),
        ...(isAvailable !== undefined && { isAvailable }),
        ...(currentLat !== undefined && currentLat !== null && currentLat !== '' && { currentLat: parseFloat(currentLat) }),
        ...(currentLng !== undefined && currentLng !== null && currentLng !== '' && { currentLng: parseFloat(currentLng) }),
      },
    });

    res.json({
      message: 'Driver updated successfully',
      driver,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllDrivers,
  getDriverById,
  createDriver,
  updateDriverStatus,
};