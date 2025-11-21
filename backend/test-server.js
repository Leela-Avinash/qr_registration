// Quick test to check if all modules load correctly
console.log('Testing module imports...\n');

try {
  console.log('✓ Loading PDFKit...');
  const PDFDocument = require('pdfkit');
  
  console.log('✓ Loading pdfGenerator...');
  const { generateEventReportPDF } = require('./utils/pdfGenerator');
  
  console.log('✓ Loading Event Controller...');
  const eventController = require('./controllers/eventController');
  
  console.log('✓ Loading Registration Controller...');
  const registrationController = require('./controllers/registrationController');
  
  console.log('✓ Loading Routes...');
  const eventRoutes = require('./routes/events');
  const registrationRoutes = require('./routes/registrations');
  
  console.log('\n✅ All modules loaded successfully!');
  console.log('\nBackend is ready to start.');
  
} catch (error) {
  console.error('\n❌ Error loading modules:');
  console.error(error.message);
  console.error('\nStack trace:');
  console.error(error.stack);
  process.exit(1);
}
