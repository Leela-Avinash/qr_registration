import { Check, X, User, Mail, Phone, Calendar } from 'lucide-react';
import { formatDate, getStatusColor } from '../../utils/helpers';
import { useState } from 'react';

const RegistrationApproval = ({ registrations, onApprove, onReject }) => {
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleReject = (registration) => {
    setRejectingId(registration._id);
  };

  const confirmReject = (registrationId) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }
    onReject(registrationId, rejectionReason);
    setRejectingId(null);
    setRejectionReason('');
  };

  const cancelReject = () => {
    setRejectingId(null);
    setRejectionReason('');
  };

  if (!registrations || registrations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-gray-600">No registrations to approve.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {registrations.map((registration) => (
        <div key={registration._id} className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {registration.event?.name || 'Event'}
                </h3>
                <span className={`${getStatusColor(registration.status)} text-white text-xs px-3 py-1 rounded-full`}>
                  {registration.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-2 text-gray-400" />
                  <span>{registration.participant?.name}</span>
                </div>
                <div className="flex items-center">
                  <Mail className="h-4 w-4 mr-2 text-gray-400" />
                  <span>{registration.participant?.email}</span>
                </div>
                {registration.participant?.phone && (
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 mr-2 text-gray-400" />
                    <span>{registration.participant.phone}</span>
                  </div>
                )}
                {registration.participant?.department && (
                  <div className="flex items-center">
                    <span className="text-gray-500">Dept:</span>
                    <span className="ml-2">{registration.participant.department}</span>
                  </div>
                )}
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                  <span>Registered: {formatDate(registration.registrationDate)}</span>
                </div>
              </div>
            </div>

            {registration.status === 'pending' && (
              <div className="flex flex-col gap-2 lg:w-48">
                {rejectingId === registration._id ? (
                  <div className="space-y-2">
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Rejection reason..."
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      rows="2"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => confirmReject(registration._id)}
                        className="flex-1 bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition text-xs"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={cancelReject}
                        className="flex-1 bg-gray-200 text-gray-700 px-3 py-1 rounded hover:bg-gray-300 transition text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => onApprove(registration._id)}
                      className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                    >
                      <Check className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(registration)}
                      className="flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RegistrationApproval;
