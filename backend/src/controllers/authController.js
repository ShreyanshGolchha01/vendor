const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

// Register a new user
const register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    const normalizedRole = (role || 'vendor').toLowerCase();
    const allowedSignupRoles = ['vendor', 'driver', 'dispatcher'];

    if (!allowedSignupRoles.includes(normalizedRole)) {
      return res.status(400).json({ message: 'Invalid role for registration' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create the user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        role: normalizedRole,
        passwordHash,
      },
    });

    if (normalizedRole === 'vendor') {
      await prisma.vendor.create({
        data: {
          userId: user.id,
          companyName: `${name} Logistics`,
          status: 'Active',
        },
      });
    }

    if (normalizedRole === 'driver') {
      await prisma.driver.create({
        data: {
          userId: user.id,
          isAvailable: true,
          status: 'Available',
        },
      });
    }

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { register, login };