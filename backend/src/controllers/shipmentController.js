const prisma = require('../config/prisma');

const shipmentStatuses = ['Pending', 'Assigned', 'In Transit', 'Delivered'];

const getVendorProfileByUser = async (userId) =>
  prisma.vendor.findFirst({ where: { userId } });

const getDriverProfileByUser = async (userId) =>
  prisma.driver.findFirst({ where: { userId } });

const canAccessShipment = async (user, shipment) => {
  if (user.role === 'admin' || user.role === 'dispatcher') {
    return true;
  }

  if (user.role === 'vendor') {
    const vendorProfile = await getVendorProfileByUser(user.id);
    return !!vendorProfile && shipment.vendorId === vendorProfile.id;
  }

  if (user.role === 'driver') {
    const driverProfile = await getDriverProfileByUser(user.id);
    return !!driverProfile && shipment.driverId === driverProfile.id;
  }

  return false;
};

// Get all shipments
const getAllShipments = async (req, res) => {
  try {
    const where = {};

    if (req.user.role === 'vendor') {
      const vendorProfile = await getVendorProfileByUser(req.user.id);
      if (!vendorProfile) {
        return res.json([]);
      }
      where.vendorId = vendorProfile.id;
    }

    if (req.user.role === 'driver') {
      const driverProfile = await getDriverProfileByUser(req.user.id);
      if (!driverProfile) {
        return res.json([]);
      }
      where.driverId = driverProfile.id;
    }

    const shipments = await prisma.shipment.findMany({
      where,
      include: {
        vendor: true,
        driver: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(shipments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get shipment by ID
const getShipmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const shipmentId = Number(id);
    if (!Number.isInteger(shipmentId) || shipmentId <= 0) {
      return res.status(400).json({ message: 'Invalid shipment id' });
    }

    const shipment = await prisma.shipment.findUnique({
      where: { id: shipmentId },
      include: {
        vendor: true,
        driver: true,
      },
    });

    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found' });
    }

    const hasAccess = await canAccessShipment(req.user, shipment);
    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied to this shipment' });
    }

    res.json(shipment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new shipment
const createShipment = async (req, res) => {
  try {
    const {
      vendorId,
      pickupAddress,
      dropAddress,
      itemDescription,
      weightKg,
      contactPhone,
    } = req.body;

    let resolvedVendorId = null;

    if (req.user?.role === 'vendor') {
      // For vendor users, always map shipment to their own vendor profile.
      let vendorProfile = await prisma.vendor.findFirst({
        where: { userId: req.user.id },
      });

      if (!vendorProfile) {
        vendorProfile = await prisma.vendor.create({
          data: {
            userId: req.user.id,
            companyName: `${req.user.email.split('@')[0]} Logistics`,
            status: 'Active',
          },
        });
      }

      resolvedVendorId = vendorProfile.id;
    } else if (req.user?.role === 'admin' || req.user?.role === 'dispatcher') {
      const parsedVendorId = Number(vendorId);
      if (!Number.isInteger(parsedVendorId) || parsedVendorId <= 0) {
        return res.status(400).json({ message: 'Valid vendorId is required' });
      }

      const vendorExists = await prisma.vendor.findUnique({
        where: { id: parsedVendorId },
      });

      if (!vendorExists) {
        return res.status(400).json({ message: 'Vendor not found' });
      }

      resolvedVendorId = parsedVendorId;
    } else {
      return res.status(403).json({ message: 'Only admin, dispatcher, or vendor can create shipments' });
    }

    const parsedWeightKg = Number(weightKg);
    if (!Number.isFinite(parsedWeightKg) || parsedWeightKg <= 0) {
      return res.status(400).json({ message: 'Valid weightKg is required' });
    }

    const shipment = await prisma.shipment.create({
      data: {
        vendorId: resolvedVendorId,
        pickupAddress,
        dropAddress,
        itemDescription,
        weightKg: parsedWeightKg,
        contactPhone,
        status: 'Pending',
      },
    });

    res.status(201).json({
      message: 'Shipment created successfully',
      shipment,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update shipment status
const updateShipmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, driverId } = req.body;

    const shipment = await prisma.shipment.update({
      where: { id: parseInt(id) },
      data: {
        status,
        ...(driverId && { driverId: parseInt(driverId) }),
        ...(status === 'Delivered' && { deliveredAt: new Date() }),
      },
    });

    // Update driver status based on shipment status
    if (driverId && status === 'Assigned') {
      await prisma.driver.update({
        where: { id: parseInt(driverId) },
        data: {
          isAvailable: false,
          status: 'On Trip',
        },
      });
    }

    // When delivered set driver back to available
    if (status === 'Delivered' && shipment.driverId) {
      await prisma.driver.update({
        where: { id: shipment.driverId },
        data: {
          isAvailable: true,
          status: 'Available',
        },
      });

      // Auto generate invoice
      await prisma.invoice.create({
        data: {
          shipmentId: shipment.id,
          vendorId: shipment.vendorId,
          amount: shipment.weightKg * 10,
          distanceKm: 0,
          status: 'draft',
        },
      });
    }

    res.json({
      message: 'Shipment updated successfully',
      shipment,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const shipmentWhere = {};

    if (req.user.role === 'vendor') {
      const vendorProfile = await getVendorProfileByUser(req.user.id);
      if (!vendorProfile) {
        return res.json({
          totalShipments: 0,
          pendingShipments: 0,
          deliveredToday: 0,
          activeDrivers: 0,
        });
      }
      shipmentWhere.vendorId = vendorProfile.id;
    }

    if (req.user.role === 'driver') {
      const driverProfile = await getDriverProfileByUser(req.user.id);
      if (!driverProfile) {
        return res.json({
          totalShipments: 0,
          pendingShipments: 0,
          deliveredToday: 0,
          activeDrivers: 0,
        });
      }
      shipmentWhere.driverId = driverProfile.id;
    }

    const totalShipments = await prisma.shipment.count();
    const pendingShipments = await prisma.shipment.count({
      where: { ...shipmentWhere, status: 'Pending' },
    });
    const deliveredToday = await prisma.shipment.count({
      where: {
        ...shipmentWhere,
        status: 'Delivered',
        deliveredAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    });

    const totalShipmentsScoped = await prisma.shipment.count({ where: shipmentWhere });

    let activeDrivers = 0;
    if (req.user.role === 'driver') {
      const driverProfile = await getDriverProfileByUser(req.user.id);
      activeDrivers = driverProfile?.isAvailable ? 1 : 0;
    } else {
      activeDrivers = await prisma.driver.count({
        where: { isAvailable: true },
      });
    }

    res.json({
      totalShipments: req.user.role === 'admin' || req.user.role === 'dispatcher' ? totalShipments : totalShipmentsScoped,
      pendingShipments,
      deliveredToday,
      activeDrivers,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllShipments,
  getShipmentById,
  createShipment,
  updateShipmentStatus,
  getDashboardStats,
};