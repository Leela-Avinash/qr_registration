import api from './api';

// Scan QR code
export const scanQRCode = async (qrData) => {
  const response = await api.post('/attendance/scan', qrData);
  return response.data;
};

// Verify QR code
export const verifyQRCode = async (qrCode) => {
  const response = await api.get(`/attendance/verify/${qrCode}`);
  return response.data;
};

// Get event attendance
export const getEventAttendance = async (eventId) => {
  const response = await api.get(`/attendance/event/${eventId}`);
  return response.data;
};
