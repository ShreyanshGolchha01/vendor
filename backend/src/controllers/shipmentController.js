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

    const shipmentId = Number(id);
    if (!Number.isInteger(shipmentId) || shipmentId <= 0) {
      return res.status(400).json({ message: 'Invalid shipment id' });
    }

    if (!shipmentStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const existingShipment = await prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!existingShipment) {
      return res.status(404).json({ message: 'Shipment not found' });
    }

    const updateData = {
      status,
      ...(status === 'Delivered' && { deliveredAt: new Date() }),
    };

    if (req.user.role === 'driver') {
      const driverProfile = await getDriverProfileByUser(req.user.id);
      if (!driverProfile) {
        return res.status(403).json({ message: 'Driver profile not found' });
      }

      if (existingShipment.driverId !== driverProfile.id) {
        return res.status(403).json({ message: 'You can only update your assigned shipments' });
      }

      if (status !== 'In Transit' && status !== 'Delivered') {
        return res.status(403).json({ message: 'Drivers can only mark In Transit or Delivered' });
      }

      if (status === 'In Transit' && existingShipment.status !== 'Assigned') {
        return res.status(400).json({ message: 'Shipment must be Assigned before marking In Transit' });
      }

      if (status === 'Delivered' && existingShipment.status !== 'In Transit') {
        return res.status(400).json({ message: 'Shipment must be In Transit before marking Delivered' });
      }
    }

    if (req.user.role === 'admin' || req.user.role === 'dispatcher') {
      if (driverId !== undefined && driverId !== null && driverId !== '') {
        const parsedDriverId = Number(driverId);
        if (!Number.isInteger(parsedDriverId) || parsedDriverId <= 0) {
          return res.status(400).json({ message: 'Invalid driverId' });
        }

        const driverExists = await prisma.driver.findUnique({ where: { id: parsedDriverId } });
        if (!driverExists) {
          return res.status(400).json({ message: 'Driver not found' });
        }

        updateData.driverId = parsedDriverId;
      }

      if (status === 'Assigned' && !updateData.driverId && !existingShipment.driverId) {
        return res.status(400).json({ message: 'driverId is required when assigning shipment' });
      }

      if (status === 'In Transit' && !existingShipment.driverId && !updateData.driverId) {
        return res.status(400).json({ message: 'Shipment must have a driver before marking In Transit' });
      }

      if (status === 'Delivered' && !existingShipment.driverId && !updateData.driverId) {
        return res.status(400).json({ message: 'Shipment must have a driver before marking Delivered' });
      }
    }

    const shipment = await prisma.shipment.update({
      where: { id: shipmentId },
      data: updateData,
    });

    // Auto generate invoice when delivered
    if (status === 'Delivered') {
      const existingInvoice = await prisma.invoice.findFirst({
        where: { shipmentId: shipment.id },
      });

      if (existingInvoice) {
        await prisma.invoice.update({
          where: { id: existingInvoice.id },
          data: {
            amount: shipment.weightKg * 10,
            status: 'draft',
          },
        });
      } else {
        await prisma.invoice.create({
          data: {
            shipmentId: shipment.id,
            vendorId: shipment.vendorId,
            amount: shipment.weightKg * 10, // Rs 10 per kg
            distanceKm: 0,
            status: 'draft',
          },
        });
      }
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