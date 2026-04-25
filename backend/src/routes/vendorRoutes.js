const express = require('express');
const router = express.Router();
const {
  getAllVendors,
  getVendorById,
  createVendor,
  updateVendorStatus,
} = require('../controllers/vendorController');
const { protect, adminOnly, allowRoles } = require('../middlewares/authMiddleware');

router.get('/', protect, allowRoles('admin', 'dispatcher'), getAllVendors);
router.get('/:id', protect, allowRoles('admin', 'dispatcher', 'vendor'), getVendorById);
router.post('/', protect, adminOnly, createVendor);
router.put('/:id/status', protect, adminOnly, updateVendorStatus);

module.exports = router;