import { Download, QrCode as QrCodeIcon } from 'lucide-react';
import { formatDate, getStatusColor, downloadQRCode } from '../../utils/helpers';

const MyRegistrations = ({ registrations }) => {
  if (!registrations || registrations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <QrCodeIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Registrations Yet</h3>
        <p className="text-gray-600 mb-4">You haven't registered for any events yet.</p>
        <a
          href="/events"
          className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Browse Events
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {registrations.map((registration) => (
        <div key={registration._id} className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {registration.event?.name || 'Event'}
              </h3>
              
              <div className="space-y-1 text-sm text-gray-600">
                <p>Date: {formatDate(registration.event?.eventDate)}</p>
                <p>Venue: {registration.event?.venue}</p>
                <p>Registered: {formatDate(registration.registrationDate)}</p>
              </div>

              <div className="mt-3">
                <span className={`${getStatusColor(registration.status)} text-white text-xs px-3 py-1 rounded-full inline-block`}>
                  {registration.status.toUpperCase()}
                </span>
              </div>

              {registration.status === 'rejected' && registration.rejectionReason && (
                <div className="mt-2 bg-red-50 border border-red-200 rounded p-2">
                  <p className="text-sm text-red-700">
                    <strong>Reason:</strong> {registration.rejectionReason}
                  </p>
                </div>
              )}
            </div>

            {registration.status === 'approved' && registration.qrCodeImage && (
              <div className="flex flex-col items-center gap-2">
                <div className="bg-white p-2 rounded border-2 border-gray-200">
                  <img
                    src={registration.qrCodeImage}
                    alt="QR Code"
                    className="w-32 h-32"
                  />
                </div>
                <button
                  onClick={() => downloadQRCode(registration.qrCodeImage, registration.event?.name)}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  <Download className="h-4 w-4" />
                  Download QR
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyRegistrations;
