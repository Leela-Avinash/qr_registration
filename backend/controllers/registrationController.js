const Registration = require('../models/Registration');
const Event = require('../models/Event');
const { generateUniqueQRString, generateQRCodeImage } = require('../utils/qrGenerator');
const { sendQRCodeEmail, sendRegistrationConfirmation } = require('../utils/emailService');

// @desc    Register for an event
// @route   POST /api/registrations
// @access  Private (Participant)
const registerForEvent = async (req, res) => {
  try {
    const { eventId, additionalInfo } = req.body;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if registration deadline has passed
    if (new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    // Check if already registered
    const existingRegistration = await Registration.findOne({
      event: eventId,
      participant: req.user._id
    });

    if (existingRegistration) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    // Check if event is full
    if (event.maxParticipants > 0) {
      const registrationCount = await Registration.countDocuments({
        event: eventId,
        status: 'approved'
      });

      if (registrationCount >= event.maxParticipants) {
        return res.status(400).json({ message: 'Event is full' });
      }
    }

    // Create registration
    const registration = await Registration.create({
      event: eventId,
      participant: req.user._id,
      additionalInfo
    });

    const populatedRegistration = await Registration.findById(registration._id)
      .populate('event', 'name eventDate venue')
      .populate('participant', 'name email');

    // Send confirmation email
    await sendRegistrationConfirmation(
      req.user.email,
      req.user.name,
      event.name
    );

    res.status(201).json(populatedRegistration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all registrations
// @route   GET /api/registrations
// @access  Private (Admin)
const getAllRegistrations = async (req, res) => {
  try {
    const { status, eventId } = req.query;
    let query = {};

    if (status) query.status = status;
    if (eventId) query.event = eventId;

    const registrations = await Registration.find(query)
      .populate('event', 'name eventDate venue')
      .populate('participant', 'name email phone department')
      .populate('approvedBy', 'name email')
      .sort({ registrationDate: -1 });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's registrations
// @route   GET /api/registrations/my-registrations
// @access  Private
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ participant: req.user._id })
      .populate('event')
      .populate('approvedBy', 'name email')
      .sort({ registrationDate: -1 });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get registration by ID
// @route   GET /api/registrations/:id
// @access  Private
const getRegistrationById = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id)
      .populate('event')
      .populate('participant', 'name email phone department')
      .populate('approvedBy', 'name email');

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    // Check authorization
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'organizer' &&
      registration.participant._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(registration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve registration
// @route   PATCH /api/registrations/:id/approve
// @access  Private (Admin)
const approveRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id)
      .populate('participant', 'name email')
      .populate('event', 'name');

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    if (registration.status === 'approved') {
      return res.status(400).json({ message: 'Registration already approved' });
    }

    // Generate QR code
    const qrString = generateUniqueQRString();
    const qrCodeImage = await generateQRCodeImage(qrString);

    registration.status = 'approved';
    registration.qrCode = qrString;
    registration.qrCodeImage = qrCodeImage;
    registration.approvedBy = req.user._id;
    registration.approvalDate = new Date();

    await registration.save();

    // Send email with QR code
    try {
      await sendQRCodeEmail(
        registration.participant.email,
        registration.participant.name,
        registration.event.name,
        qrCodeImage
      );
    } catch (emailError) {
      console.error('Error sending email:', emailError);
    }

    const updatedRegistration = await Registration.findById(registration._id)
      .populate('event')
      .populate('participant', 'name email phone department')
      .populate('approvedBy', 'name email');

    res.json(updatedRegistration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reject registration
// @route   PATCH /api/registrations/:id/reject
// @access  Private (Admin)
const rejectRegistration = async (req, res) => {
  try {
    const { rejectionReason } = req.body;

    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    registration.status = 'rejected';
    registration.rejectionReason = rejectionReason || 'No reason provided';
    registration.approvedBy = req.user._id;
    registration.approvalDate = new Date();

    await registration.save();

    const updatedRegistration = await Registration.findById(registration._id)
      .populate('event')
      .populate('participant', 'name email phone department')
      .populate('approvedBy', 'name email');

    res.json(updatedRegistration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/:id
// @access  Private
const cancelRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    // Check authorization
    if (
      req.user.role !== 'admin' &&
      registration.participant.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Registration.findByIdAndDelete(req.params.id);
    res.json({ message: 'Registration cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    On-spot registration by organizer
// @route   POST /api/registrations/on-spot
// @access  Private (Organizer, Admin)
const onSpotRegistration = async (req, res) => {
  try {
    const { eventId, participantData } = req.body;
    const { name, email, phone, department, additionalInfo } = participantData;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if event is full
    if (event.maxParticipants > 0) {
      const registrationCount = await Registration.countDocuments({
        event: eventId,
        status: 'approved'
      });

      if (registrationCount >= event.maxParticipants) {
        return res.status(400).json({ message: 'Event is full' });
      }
    }

    // Find or create participant user
    const User = require('../models/User');
    let participant = await User.findOne({ email });

    if (!participant) {
      // Create new participant user with temporary password
      const bcrypt = require('bcryptjs');
      const tempPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      participant = await User.create({
        name,
        email,
        password: hashedPassword,
        phone: phone || '',
        department: department || '',
        role: 'participant'
      });
    }

    // Check if already registered
    const existingRegistration = await Registration.findOne({
      event: eventId,
      participant: participant._id
    });

    if (existingRegistration) {
      return res.status(400).json({ 
        message: 'Participant already registered for this event',
        registration: existingRegistration 
      });
    }

    // Generate QR code immediately
    const qrString = generateUniqueQRString();
    const qrCodeImage = await generateQRCodeImage(qrString);

    // Create registration with auto-approval
    const registration = await Registration.create({
      event: eventId,
      participant: participant._id,
      additionalInfo: additionalInfo || {},
      status: 'approved',
      qrCode: qrString,
      qrCodeImage: qrCodeImage,
      approvedBy: req.user._id,
      approvalDate: new Date()
    });

    // Automatically mark attendance for on-spot registration
    const Attendance = require('../models/Attendance');
    const attendance = await Attendance.create({
      event: eventId,
      participant: participant._id,
      registration: registration._id,
      checkInTime: new Date(),
      checkInBy: req.user._id
    });

    const populatedRegistration = await Registration.findById(registration._id)
      .populate('event', 'name eventDate venue startTime endTime')
      .populate('participant', 'name email phone department');

    res.status(201).json({
      message: 'On-spot registration successful with attendance marked',
      registration: populatedRegistration,
      attendance: attendance,
      qrCode: qrCodeImage
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerForEvent,
  getAllRegistrations,
  getMyRegistrations,
  getRegistrationById,
  approveRegistration,
  rejectRegistration,
  cancelRegistration,
  onSpotRegistration
};
