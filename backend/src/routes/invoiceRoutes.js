const express = require('express');
const router = express.Router();
const { getAllInvoices, getInvoiceByShipment } = require('../controllers/invoiceController');
const { protect, allowRoles } = require('../middlewares/authMiddleware');

router.get('/', protect, allowRoles('admin', 'dispatcher', 'vendor', 'driver'), getAllInvoices);
router.get('/shipment/:shipmentId', protect, allowRoles('admin', 'dispatcher', 'vendor', 'driver'), getInvoiceByShipment);

module.exports = router;