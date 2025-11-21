import { useState } from 'react';
import { UserPlus, CheckCircle, QrCode as QrCodeIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const OnSpotRegistration = ({ events }) => {
  const [formData, setFormData] = useState({
    eventId: events[0]?._id || '',
    name: '',
    email: '',
    phone: '',
    department: '',
    additionalInfo: ''
  });
  const [loading, setLoading] = useState(false);
  const [registrationResult, setRegistrationResult] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setRegistrationResult(null);

    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.post(
        `${API_BASE}/registrations/on-spot`,
        {
          eventId: formData.eventId,
          participantData: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            department: formData.department,
            additionalInfo: formData.additionalInfo
          }
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      toast.success('On-spot registration successful!');
      setRegistrationResult(response.data);

      // Reset form
      setFormData({
        ...formData,
        name: '',
        email: '',
        phone: '',
        department: '',
        additionalInfo: ''
      });
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintQR = () => {
    if (registrationResult?.qrCode) {
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>QR Code - ${registrationResult.registration.participant.name}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 20px;
              }
              .qr-container {
                text-align: center;
                border: 2px solid #2563eb;
                padding: 30px;
                border-radius: 10px;
                margin: 20px;
              }
              img {
                max-width: 300px;
                height: auto;
              }
              h2 { color: #2563eb; margin: 10px 0; }
              p { margin: 5px 0; color: #374151; }
              .event-name { font-size: 18px; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="qr-container">
              <h2>${registrationResult.registration.participant.name}</h2>
              <p class="event-name">${registrationResult.registration.event.name}</p>
              <p>${new Date(registrationResult.registration.event.eventDate).toLocaleDateString()}</p>
              <p>${registrationResult.registration.event.venue}</p>
              <img src="${registrationResult.qrCode}" alt="QR Code" />
              <p style="margin-top: 15px; font-size: 12px;">Show this QR code at the event venue</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <UserPlus className="h-8 w-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">On-Spot Registration</h2>
            <p className="text-sm text-gray-600">Register participants directly at the event venue</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Event Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Event *
            </label>
            <select
              name="eventId"
              value={formData.eventId}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.name} - {new Date(event.eventDate).toLocaleDateString()} - {event.venue}
                </option>
              ))}
            </select>
          </div>

          {/* Participant Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="+1234567890"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Computer Science"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Information
            </label>
            <textarea
              name="additionalInfo"
              value={formData.additionalInfo}
              onChange={handleChange}
              rows="2"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Any special requirements or notes..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
          >
            {loading ? 'Registering...' : 'Register Participant'}
          </button>
        </form>
      </div>

      {/* Registration Success */}
      {registrationResult && (
        <div className="bg-green-50 border-2 border-green-200 rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <div>
              <h3 className="text-xl font-bold text-green-800">Registration Successful!</h3>
              <p className="text-sm text-green-700">QR Code generated and ready to scan</p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Participant Name</p>
                <p className="font-semibold text-gray-900">
                  {registrationResult.registration.participant.name}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold text-gray-900">
                  {registrationResult.registration.participant.email}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Event</p>
                <p className="font-semibold text-gray-900">
                  {registrationResult.registration.event.name}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                  ✓ Approved
                </span>
              </div>
            </div>

            {/* QR Code Display */}
            <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-lg">
              <QrCodeIcon className="h-6 w-6 text-gray-600 mb-2" />
              <p className="text-sm font-medium text-gray-700 mb-3">QR Code</p>
              <img
                src={registrationResult.qrCode}
                alt="QR Code"
                className="w-64 h-64 border-4 border-blue-500 rounded-lg"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handlePrintQR}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              Print QR Code
            </button>
            <button
              onClick={() => setRegistrationResult(null)}
              className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition font-semibold"
            >
              Register Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnSpotRegistration;
