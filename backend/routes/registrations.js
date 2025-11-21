const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  getAllRegistrations,
  getMyRegistrations,
  getRegistrationById,
  approveRegistration,
  rejectRegistration,
  cancelRegistration,
  onSpotRegistration
} = require('../controllers/registrationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/', protect, authorize('admin', 'organizer'), getAllRegistrations);
router.post('/', protect, registerForEvent);
router.post('/on-spot', protect, authorize('organizer', 'admin'), onSpotRegistration);
router.get('/my-registrations', protect, getMyRegistrations);
router.get('/:id', protect, getRegistrationById);
router.patch('/:id/approve', protect, authorize('admin'), approveRegistration);
router.patch('/:id/reject', protect, authorize('admin'), rejectRegistration);
router.delete('/:id', protect, cancelRegistration);

module.exports = router;
