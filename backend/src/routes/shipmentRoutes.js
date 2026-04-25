const express = require('express');
const router = express.Router();
const {
  getAllShipments,
  getShipmentById,
  createShipment,
  updateShipmentStatus,
  getDashboardStats,
} = require('../controllers/shipmentController');
const { protect, allowRoles } = require('../middlewares/authMiddleware');

router.get('/stats/dashboard', protect, allowRoles('admin', 'dispatcher', 'vendor', 'driver'), getDashboardStats);
router.get('/', protect, allowRoles('admin', 'dispatcher', 'vendor', 'driver'), getAllShipments);
router.get('/:id', protect, allowRoles('admin', 'dispatcher', 'vendor', 'driver'), getShipmentById);
router.post('/', protect, allowRoles('admin', 'dispatcher', 'vendor'), createShipment);
router.put('/:id/status', protect, allowRoles('admin', 'dispatcher', 'driver'), updateShipmentStatus);

module.exports = router;