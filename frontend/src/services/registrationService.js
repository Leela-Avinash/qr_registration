import api from './api';

// Get all registrations (admin only)
export const getAllRegistrations = async (params = {}) => {
  const response = await api.get('/registrations', { params });
  return response.data;
};

// Register for event
export const registerForEvent = async (registrationData) => {
  const response = await api.post('/registrations', registrationData);
  return response.data;
};

// Get my registrations
export const getMyRegistrations = async () => {
  const response = await api.get('/registrations/my-registrations');
  return response.data;
};

// Get registration by ID
export const getRegistrationById = async (id) => {
  const response = await api.get(`/registrations/${id}`);
  return response.data;
};

// Approve registration
export const approveRegistration = async (id) => {
  const response = await api.patch(`/registrations/${id}/approve`);
  return response.data;
};

// Reject registration
export const rejectRegistration = async (id, rejectionReason) => {
  const response = await api.patch(`/registrations/${id}/reject`, { rejectionReason });
  return response.data;
};

// Cancel registration
export const cancelRegistration = async (id) => {
  const response = await api.delete(`/registrations/${id}`);
  return response.data;
};
