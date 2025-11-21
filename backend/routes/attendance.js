const express = require('express');
const router = express.Router();
const {
  scanQRCode,
  verifyQRCode,
  getEventAttendance
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.post('/scan', protect, authorize('admin', 'organizer'), scanQRCode);
router.get('/verify/:qrCode', protect, authorize('admin', 'organizer'), verifyQRCode);
router.get('/event/:eventId', protect, authorize('admin', 'organizer'), getEventAttendance);

module.exports = router;
