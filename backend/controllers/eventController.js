const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Attendance = require('../models/Attendance');

// @desc    Create new event
// @route   POST /api/events
// @access  Private (Admin)
const createEvent = async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      createdBy: req.user._id
    };

    const event = await Event.create(eventData);
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const { status, category, search } = req.query;
    let query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const events = await Event.find(query)
      .populate('createdBy', 'name email')
      .populate('organizers', 'name email')
      .sort({ eventDate: -1 });

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('organizers', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Admin)
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedEvent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Admin)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get event registrations
// @route   GET /api/events/:id/registrations
// @access  Private (Admin, Organizer)
const getEventRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ event: req.params.id })
      .populate('participant', 'name email phone department')
      .populate('approvedBy', 'name email')
      .sort({ registrationDate: -1 });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get event attendance
// @route   GET /api/events/:id/attendance
// @access  Private (Admin, Organizer)
const getEventAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({ event: req.params.id })
      .populate('participant', 'name email phone department')
      .populate('checkInBy', 'name email')
      .sort({ checkInTime: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get event report
// @route   GET /api/events/:id/report
// @access  Private (Admin)
const getEventReport = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('organizers', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Get registrations with full details
    const registrations = await Registration.find({ event: req.params.id })
      .populate('participant', 'name email phone department')
      .populate('approvedBy', 'name email')
      .sort({ registrationDate: -1 });

    // Get attendance with full details
    const attendanceRecords = await Attendance.find({ event: req.params.id })
      .populate('participant', 'name email phone department')
      .populate('checkInBy', 'name email')
      .sort({ checkInTime: -1 });

    // Calculate statistics
    const totalRegistrations = registrations.length;
    const approvedRegistrations = registrations.filter(r => r.status === 'approved').length;
    const pendingRegistrations = registrations.filter(r => r.status === 'pending').length;
    const rejectedRegistrations = registrations.filter(r => r.status === 'rejected').length;
    const totalAttendance = attendanceRecords.length;
    const attendanceRate = approvedRegistrations > 0 
      ? ((totalAttendance / approvedRegistrations) * 100).toFixed(2) 
      : 0;

    // Department-wise breakdown
    const departmentStats = {};
    registrations.forEach(reg => {
      const dept = reg.participant?.department || 'Not Specified';
      if (!departmentStats[dept]) {
        departmentStats[dept] = {
          registered: 0,
          attended: 0
        };
      }
      if (reg.status === 'approved') {
        departmentStats[dept].registered++;
      }
    });

    attendanceRecords.forEach(att => {
      const dept = att.participant?.department || 'Not Specified';
      if (departmentStats[dept]) {
        departmentStats[dept].attended++;
      }
    });

    // Time-based analytics (attendance by hour)
    const attendanceByHour = {};
    attendanceRecords.forEach(att => {
      const hour = new Date(att.checkInTime).getHours();
      attendanceByHour[hour] = (attendanceByHour[hour] || 0) + 1;
    });

    // Registration trend (registrations by date)
    const registrationsByDate = {};
    registrations.forEach(reg => {
      const date = new Date(reg.registrationDate).toLocaleDateString();
      registrationsByDate[date] = (registrationsByDate[date] || 0) + 1;
    });

    const report = {
      event: {
        _id: event._id,
        name: event.name,
        description: event.description,
        eventDate: event.eventDate,
        startTime: event.startTime,
        endTime: event.endTime,
        venue: event.venue,
        category: event.category,
        maxParticipants: event.maxParticipants,
        createdBy: event.createdBy,
        organizers: event.organizers
      },
      statistics: {
        totalRegistrations,
        approvedRegistrations,
        pendingRegistrations,
        rejectedRegistrations,
        totalAttendance,
        attendanceRate: parseFloat(attendanceRate),
        noShowCount: approvedRegistrations - totalAttendance
      },
      departmentStats,
      attendanceByHour,
      registrationsByDate,
      registrations: registrations.map(reg => ({
        _id: reg._id,
        participant: reg.participant,
        status: reg.status,
        registrationDate: reg.registrationDate,
        approvalDate: reg.approvalDate,
        approvedBy: reg.approvedBy
      })),
      attendanceRecords: attendanceRecords.map(att => ({
        _id: att._id,
        participant: att.participant,
        checkInTime: att.checkInTime,
        checkInBy: att.checkInBy
      })),
      generatedAt: new Date()
    };

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Download event report as PDF
// @route   GET /api/events/:id/report/download
// @access  Private (Admin)
const downloadEventReport = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('organizers', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Get registrations
    const registrations = await Registration.find({ event: req.params.id })
      .populate('participant', 'name email phone department')
      .populate('approvedBy', 'name email')
      .sort({ registrationDate: -1 });

    // Get attendance
    const attendanceRecords = await Attendance.find({ event: req.params.id })
      .populate('participant', 'name email phone department')
      .populate('checkInBy', 'name email')
      .sort({ checkInTime: -1 });

    // Calculate statistics
    const totalRegistrations = registrations.length;
    const approvedRegistrations = registrations.filter(r => r.status === 'approved').length;
    const pendingRegistrations = registrations.filter(r => r.status === 'pending').length;
    const rejectedRegistrations = registrations.filter(r => r.status === 'rejected').length;
    const totalAttendance = attendanceRecords.length;
    const attendanceRate = approvedRegistrations > 0 
      ? ((totalAttendance / approvedRegistrations) * 100).toFixed(2) 
      : 0;

    // Department-wise breakdown
    const departmentStats = {};
    registrations.forEach(reg => {
      const dept = reg.participant?.department || 'Not Specified';
      if (!departmentStats[dept]) {
        departmentStats[dept] = { registered: 0, attended: 0 };
      }
      if (reg.status === 'approved') {
        departmentStats[dept].registered++;
      }
    });

    attendanceRecords.forEach(att => {
      const dept = att.participant?.department || 'Not Specified';
      if (departmentStats[dept]) {
        departmentStats[dept].attended++;
      }
    });

    const reportData = {
      event: {
        _id: event._id,
        name: event.name,
        description: event.description,
        eventDate: event.eventDate,
        startTime: event.startTime,
        endTime: event.endTime,
        venue: event.venue,
        category: event.category,
        maxParticipants: event.maxParticipants,
        createdBy: event.createdBy,
        organizers: event.organizers
      },
      statistics: {
        totalRegistrations,
        approvedRegistrations,
        pendingRegistrations,
        rejectedRegistrations,
        totalAttendance,
        attendanceRate: parseFloat(attendanceRate),
        noShowCount: approvedRegistrations - totalAttendance
      },
      departmentStats,
      registrations: registrations.map(reg => ({
        _id: reg._id,
        participant: reg.participant,
        status: reg.status,
        registrationDate: reg.registrationDate,
        approvalDate: reg.approvalDate,
        approvedBy: reg.approvedBy
      })),
      attendanceRecords: attendanceRecords.map(att => ({
        _id: att._id,
        participant: att.participant,
        checkInTime: att.checkInTime,
        checkInBy: att.checkInBy
      })),
      generatedAt: new Date()
    };

    // Generate PDF
    const { generateEventReportPDF } = require('../utils/pdfGenerator');
    const pdfDoc = generateEventReportPDF(reportData);

    // Set response headers
    const filename = `${event.name.replace(/[^a-z0-9]/gi, '_')}_Report_${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Pipe PDF to response
    pdfDoc.pipe(res);
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventRegistrations,
  getEventAttendance,
  getEventReport,
  downloadEventReport
};
