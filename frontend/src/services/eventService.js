import api from './api';

// Get all events
export const getEvents = async (params = {}) => {
  const response = await api.get('/events', { params });
  return response.data;
};

// Get event by ID
export const getEventById = async (id) => {
  const response = await api.get(`/events/${id}`);
  return response.data;
};

// Create event
export const createEvent = async (eventData) => {
  const response = await api.post('/events', eventData);
  return response.data;
};

// Update event
export const updateEvent = async (id, eventData) => {
  const response = await api.put(`/events/${id}`, eventData);
  return response.data;
};

// Delete event
export const deleteEvent = async (id) => {
  const response = await api.delete(`/events/${id}`);
  return response.data;
};

// Get event registrations
export const getEventRegistrations = async (id) => {
  const response = await api.get(`/events/${id}/registrations`);
  return response.data;
};

// Get event attendance
export const getEventAttendance = async (id) => {
  const response = await api.get(`/events/${id}/attendance`);
  return response.data;
};

// Get event report
export const getEventReport = async (id) => {
  const response = await api.get(`/events/${id}/report`);
  return response.data;
};

// Download event report as PDF
export const downloadEventReport = async (id, eventName) => {
  const token = localStorage.getItem('token');
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const response = await fetch(
    `${API_BASE}/events/${id}/report/download`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error('Failed to download report');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${eventName.replace(/[^a-z0-9]/gi, '_')}_Report.pdf`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};
