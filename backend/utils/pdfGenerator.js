const PDFDocument = require('pdfkit');

/**
 * Generate a comprehensive event report PDF
 * @param {Object} reportData - The report data from getEventReport
 * @returns {PDFDocument} - The PDF document stream
 */
const generateEventReportPDF = (reportData) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  const { event, statistics, departmentStats, registrations, attendanceRecords, generatedAt } = reportData;

  // Helper function to format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Title
  doc
    .fontSize(24)
    .font('Helvetica-Bold')
    .text('EVENT REPORT', { align: 'center' })
    .moveDown(0.5);

  // Event Details Section
  doc
    .fontSize(18)
    .fillColor('#2563eb')
    .text(event.name, { align: 'center' })
    .fillColor('#000000')
    .fontSize(10)
    .font('Helvetica')
    .text(`Generated on: ${formatDate(generatedAt)}`, { align: 'center' })
    .moveDown(1);

  // Event Information Box
  doc
    .fontSize(12)
    .font('Helvetica-Bold')
    .text('Event Information', { underline: true })
    .moveDown(0.3)
    .font('Helvetica')
    .fontSize(10);

  doc.text(`Date: ${formatDate(event.eventDate)}`);
  doc.text(`Time: ${event.startTime} - ${event.endTime}`);
  doc.text(`Venue: ${event.venue}`);
  doc.text(`Category: ${event.category}`);
  if (event.maxParticipants > 0) {
    doc.text(`Capacity: ${event.maxParticipants} participants`);
  }
  doc.moveDown(1);

  // Statistics Section
  doc
    .fontSize(14)
    .font('Helvetica-Bold')
    .fillColor('#2563eb')
    .text('Key Statistics', { underline: true })
    .fillColor('#000000')
    .moveDown(0.5);

  // Statistics Grid
  const statsY = doc.y;
  const col1X = 50;
  const col2X = 250;
  const col3X = 450;

  // Row 1
  doc.fontSize(10).font('Helvetica-Bold');
  doc.text('Total Registrations:', col1X, statsY);
  doc.font('Helvetica').text(statistics.totalRegistrations.toString(), col1X + 120, statsY);

  doc.font('Helvetica-Bold').text('Approved:', col2X, statsY);
  doc.font('Helvetica').text(statistics.approvedRegistrations.toString(), col2X + 70, statsY);

  // Row 2
  const row2Y = statsY + 20;
  doc.font('Helvetica-Bold').text('Pending:', col1X, row2Y);
  doc.font('Helvetica').text(statistics.pendingRegistrations.toString(), col1X + 120, row2Y);

  doc.font('Helvetica-Bold').text('Rejected:', col2X, row2Y);
  doc.font('Helvetica').text(statistics.rejectedRegistrations.toString(), col2X + 70, row2Y);

  // Row 3 - Attendance
  const row3Y = row2Y + 20;
  doc.font('Helvetica-Bold').text('Total Attendance:', col1X, row3Y);
  doc.font('Helvetica').text(statistics.totalAttendance.toString(), col1X + 120, row3Y);

  doc.font('Helvetica-Bold').text('No-Shows:', col2X, row3Y);
  doc.font('Helvetica').text(statistics.noShowCount.toString(), col2X + 70, row3Y);

  // Attendance Rate - Highlighted
  const row4Y = row3Y + 25;
  doc
    .fontSize(12)
    .font('Helvetica-Bold')
    .fillColor('#16a34a')
    .text('Attendance Rate:', col1X, row4Y);
  doc
    .fontSize(16)
    .text(`${statistics.attendanceRate}%`, col1X + 120, row4Y - 2)
    .fillColor('#000000')
    .fontSize(10);

  doc.moveDown(2.5);

  // Department-wise Statistics
  if (Object.keys(departmentStats).length > 0) {
    doc
      .fontSize(12)
      .font('Helvetica-Bold')
      .fillColor('#2563eb')
      .text('Department-wise Breakdown', { underline: true })
      .fillColor('#000000')
      .moveDown(0.5);

    // Table header
    const tableTop = doc.y;
    const tableLeft = 50;
    doc
      .fontSize(9)
      .font('Helvetica-Bold')
      .text('Department', tableLeft, tableTop, { width: 200 })
      .text('Registered', tableLeft + 220, tableTop, { width: 80, align: 'center' })
      .text('Attended', tableLeft + 310, tableTop, { width: 80, align: 'center' })
      .text('Rate', tableLeft + 400, tableTop, { width: 80, align: 'center' });

    // Table line
    doc
      .moveTo(tableLeft, tableTop + 15)
      .lineTo(520, tableTop + 15)
      .stroke();

    // Table rows
    let rowY = tableTop + 20;
    doc.fontSize(9).font('Helvetica');

    Object.entries(departmentStats).forEach(([dept, stats]) => {
      if (rowY > 700) {
        doc.addPage();
        rowY = 50;
      }

      const rate = stats.registered > 0 ? ((stats.attended / stats.registered) * 100).toFixed(1) : '0';

      doc.text(dept, tableLeft, rowY, { width: 200 });
      doc.text(stats.registered.toString(), tableLeft + 220, rowY, { width: 80, align: 'center' });
      doc.text(stats.attended.toString(), tableLeft + 310, rowY, { width: 80, align: 'center' });
      doc.text(`${rate}%`, tableLeft + 400, rowY, { width: 80, align: 'center' });

      rowY += 18;
    });

    doc.moveDown(1);
  }

  // New page for detailed lists
  doc.addPage();

  // Registrations List
  doc
    .fontSize(14)
    .font('Helvetica-Bold')
    .fillColor('#2563eb')
    .text('Approved Registrations List', { underline: true })
    .fillColor('#000000')
    .moveDown(0.5);

  const approvedRegs = registrations.filter(r => r.status === 'approved');

  if (approvedRegs.length > 0) {
    doc.fontSize(8).font('Helvetica-Bold');
    let listY = doc.y;
    doc.text('#', 50, listY, { width: 30 });
    doc.text('Name', 80, listY, { width: 150 });
    doc.text('Email', 235, listY, { width: 140 });
    doc.text('Department', 380, listY, { width: 100 });
    doc.text('Status', 485, listY, { width: 60 });

    doc.moveTo(50, listY + 12).lineTo(545, listY + 12).stroke();

    listY += 18;
    doc.font('Helvetica').fontSize(8);

    approvedRegs.forEach((reg, index) => {
      if (listY > 750) {
        doc.addPage();
        listY = 50;
      }

      doc.text((index + 1).toString(), 50, listY, { width: 30 });
      doc.text(reg.participant?.name || 'N/A', 80, listY, { width: 150 });
      doc.text(reg.participant?.email || 'N/A', 235, listY, { width: 140 });
      doc.text(reg.participant?.department || 'N/A', 380, listY, { width: 100 });
      
      const attended = attendanceRecords.some(
        att => att.participant?._id?.toString() === reg.participant?._id?.toString()
      );
      doc.text(attended ? '✓ Present' : '✗ Absent', 485, listY, { width: 60 });

      listY += 15;
    });
  } else {
    doc.fontSize(10).font('Helvetica').text('No approved registrations yet.');
  }

  doc.moveDown(2);

  // Attendance Records
  if (attendanceRecords.length > 0) {
    if (doc.y > 600) {
      doc.addPage();
    }

    doc
      .fontSize(14)
      .font('Helvetica-Bold')
      .fillColor('#2563eb')
      .text('Attendance Records', { underline: true })
      .fillColor('#000000')
      .moveDown(0.5);

    doc.fontSize(8).font('Helvetica-Bold');
    let attY = doc.y;
    doc.text('#', 50, attY, { width: 30 });
    doc.text('Name', 80, attY, { width: 150 });
    doc.text('Email', 235, attY, { width: 140 });
    doc.text('Check-in Time', 380, attY, { width: 120 });

    doc.moveTo(50, attY + 12).lineTo(545, attY + 12).stroke();

    attY += 18;
    doc.font('Helvetica').fontSize(8);

    attendanceRecords.forEach((att, index) => {
      if (attY > 750) {
        doc.addPage();
        attY = 50;
      }

      doc.text((index + 1).toString(), 50, attY, { width: 30 });
      doc.text(att.participant?.name || 'N/A', 80, attY, { width: 150 });
      doc.text(att.participant?.email || 'N/A', 235, attY, { width: 140 });
      doc.text(
        `${formatDate(att.checkInTime)} ${formatTime(att.checkInTime)}`,
        380,
        attY,
        { width: 120 }
      );

      attY += 15;
    });
  }

  // Footer on last page
  doc.moveDown(2);
  doc
    .fontSize(8)
    .font('Helvetica')
    .fillColor('#6b7280')
    .text('---', { align: 'center' })
    .text('This report was automatically generated by QR Event Registration System', {
      align: 'center'
    })
    .text(`Report ID: ${event._id}`, { align: 'center' });

  doc.end();
  return doc;
};

module.exports = { generateEventReportPDF };
