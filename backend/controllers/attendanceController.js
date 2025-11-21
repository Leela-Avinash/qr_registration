const Attendance = require('../models/Attendance');
const Registration = require('../models/Registration');

// @desc    Scan QR code and mark attendance
// @route   POST /api/attendance/scan
// @access  Private (Admin, Organizer)
const scanQRCode = async (req, res) => {
  try {
    const { qrCode, location } = req.body;

    // Find registration by QR code
    const registration = await Registration.findOne({ qrCode })
      .populate('event', 'name eventDate venue')
      .populate('participant', 'name email phone department');

    if (!registration) {
      return res.status(404).json({ message: 'Invalid QR code' });
    }

    if (registration.status !== 'approved') {
      return res.status(400).json({ message: 'Registration not approved' });
    }

    // Check if already marked attendance
    const existingAttendance = await Attendance.findOne({
      registration: registration._id,
      scanType: 'entry'
    });

    if (existingAttendance) {
      return res.status(400).json({ 
        message: 'Attendance already marked',
        attendance: existingAttendance
      });
    }

    // Mark attendance
    const attendance = await Attendance.create({
      registration: registration._id,
      event: registration.event._id,
      participant: registration.participant._id,
      checkInBy: req.user._id,
      location: location || '',
      scanType: 'entry'
    });

    const populatedAttendance = await Attendance.findById(attendance._id)
      .populate('registration')
      .populate('event', 'name eventDate venue')
      .populate('participant', 'name email phone department')
      .populate('checkInBy', 'name email');

    res.status(201).json({
      message: 'Attendance marked successfully',
      attendance: populatedAttendance,
      participantDetails: registration.participant
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify QR code
// @route   GET /api/attendance/verify/:qrCode
// @access  Private (Admin, Organizer)
const verifyQRCode = async (req, res) => {
  try {
    const { qrCode } = req.params;

    const registration = await Registration.findOne({ qrCode })
      .populate('event', 'name eventDate venue')
      .populate('participant', 'name email phone department');

    if (!registration) {
      return res.status(404).json({ 
        valid: false,
        message: 'Invalid QR code' 
      });
    }

    if (registration.status !== 'approved') {
      return res.status(400).json({ 
        valid: false,
        message: 'Registration not approved' 
      });
    }

    // Check if already attended
    const existingAttendance = await Attendance.findOne({
      registration: registration._id,
      scanType: 'entry'
    });

    res.json({
      valid: true,
      alreadyAttended: !!existingAttendance,
      registration,
      attendance: existingAttendance || null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance for event
// @route   GET /api/attendance/event/:eventId
// @access  Private (Admin, Organizer)
const getEventAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({ event: req.params.eventId })
      .populate('participant', 'name email phone department')
      .populate('checkInBy', 'name email')
      .sort({ checkInTime: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  scanQRCode,
  verifyQRCode,
  getEventAttendance
};
