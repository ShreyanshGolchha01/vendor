const express = require('express');
const router = express.Router();
const {
  getAllDrivers,
  getDriverById,
  createDriver,
  updateDriverStatus,
} = require('../controllers/driverController');
const { protect, adminOnly, allowRoles } = require('../middlewares/authMiddleware');

router.get('/', protect, allowRoles('admin', 'dispatcher'), getAllDrivers);
router.get('/:id', protect, allowRoles('admin', 'dispatcher', 'driver'), getDriverById);
router.post('/', protect, adminOnly, createDriver);
router.put('/:id/status', protect, allowRoles('admin', 'dispatcher', 'driver'), updateDriverStatus);

module.exports = router;