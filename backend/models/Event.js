const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add an event name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  venue: {
    type: String,
    required: [true, 'Please add a venue']
  },
  eventDate: {
    type: Date,
    required: [true, 'Please add an event date']
  },
  startTime: {
    type: String,
    required: [true, 'Please add a start time']
  },
  endTime: {
    type: String,
    required: [true, 'Please add an end time']
  },
  category: {
    type: String,
    enum: ['academic', 'cultural', 'technical', 'extracurricular'],
    required: [true, 'Please select a category']
  },
  eligibility: [{
    type: String
  }],
  maxParticipants: {
    type: Number,
    default: 0
  },
  posterImage: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  organizers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'ongoing', 'completed', 'cancelled'],
    default: 'draft'
  },
  registrationDeadline: {
    type: Date,
    required: [true, 'Please add a registration deadline']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Event', eventSchema);
