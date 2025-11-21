const express = require('express');
const router = express.Router();
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventRegistrations,
  getEventAttendance,
  getEventReport,
  downloadEventReport
} = require('../controllers/eventController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.route('/')
  .get(getEvents)
  .post(protect, authorize('admin'), createEvent);

router.route('/:id')
  .get(getEventById)
  .put(protect, authorize('admin'), updateEvent)
  .delete(protect, authorize('admin'), deleteEvent);

router.get('/:id/registrations', protect, authorize('admin', 'organizer'), getEventRegistrations);
router.get('/:id/attendance', protect, authorize('admin', 'organizer'), getEventAttendance);
router.get('/:id/report', protect, authorize('admin'), getEventReport);
router.get('/:id/report/download', protect, authorize('admin'), downloadEventReport);

module.exports = router;
