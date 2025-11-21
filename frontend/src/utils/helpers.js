// Format date to readable string
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Format date and time
export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Check if event registration is open
export const isRegistrationOpen = (event) => {
  const now = new Date();
  const deadline = new Date(event.registrationDeadline);
  return now < deadline && event.status === 'published';
};

// Get status badge color
export const getStatusColor = (status) => {
  const colors = {
    draft: 'bg-gray-500',
    published: 'bg-blue-500',
    ongoing: 'bg-green-500',
    completed: 'bg-purple-500',
    cancelled: 'bg-red-500',
    pending: 'bg-yellow-500',
    approved: 'bg-green-500',
    rejected: 'bg-red-500'
  };
  return colors[status] || 'bg-gray-500';
};

// Validate email
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Validate phone
export const validatePhone = (phone) => {
  const re = /^[0-9]{10}$/;
  return re.test(phone);
};

// Download QR code
export const downloadQRCode = (qrCodeImage, eventName) => {
  const link = document.createElement('a');
  link.href = qrCodeImage;
  link.download = `${eventName}-QR-Code.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
