const prisma = require('../config/prisma');

// Get all invoices
const getAllInvoices = async (req, res) => {
  try {
    const where = {};

    if (req.user.role === 'vendor') {
      const vendorProfile = await prisma.vendor.findFirst({ where: { userId: req.user.id } });
      if (!vendorProfile) {
        return res.json([]);
      }
      where.vendorId = vendorProfile.id;
    }

    if (req.user.role === 'driver') {
      const driverProfile = await prisma.driver.findFirst({ where: { userId: req.user.id } });
      if (!driverProfile) {
        return res.json([]);
      }

      const assignedShipments = await prisma.shipment.findMany({
        where: { driverId: driverProfile.id },
        select: { id: true },
      });

      where.shipmentId = {
        in: assignedShipments.map((s) => s.id),
      };
    }

    const invoices = await prisma.invoice.findMany({
      where,
      orderBy: { generatedAt: 'desc' },
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get invoice by shipment ID
const getInvoiceByShipment = async (req, res) => {
  try {
    const { shipmentId } = req.params;
    const parsedShipmentId = Number(shipmentId);
    if (!Number.isInteger(parsedShipmentId) || parsedShipmentId <= 0) {
      return res.status(400).json({ message: 'Invalid shipment id' });
    }

    const where = { shipmentId: parsedShipmentId };

    if (req.user.role === 'vendor') {
      const vendorProfile = await prisma.vendor.findFirst({ where: { userId: req.user.id } });
      if (!vendorProfile) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      where.vendorId = vendorProfile.id;
    }

    if (req.user.role === 'driver') {
      const driverProfile = await prisma.driver.findFirst({ where: { userId: req.user.id } });
      if (!driverProfile) {
        return res.status(404).json({ message: 'Invoice not found' });
      }

      const shipment = await prisma.shipment.findFirst({
        where: {
          id: parsedShipmentId,
          driverId: driverProfile.id,
        },
      });

      if (!shipment) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
    }

    const invoice = await prisma.invoice.findFirst({
      where,
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getAllInvoices, getInvoiceByShipment };