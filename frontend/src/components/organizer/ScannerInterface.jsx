import { useState } from 'react';
import { CheckCircle, XCircle, User, Mail, Calendar, MapPin } from 'lucide-react';
import QRScanner from '../common/QRScanner';
import { scanQRCode, verifyQRCode } from '../../services/attendanceService';
import { formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ScannerInterface = () => {
  const [scanning, setScanning] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const handleScan = async (qrCode) => {
    setVerifying(true);
    setScannedData(null);

    try {
      // First verify the QR code
      const verifyResult = await verifyQRCode(qrCode);
      
      if (!verifyResult.valid) {
        toast.error(verifyResult.message || 'Invalid QR Code');
        setScannedData({ error: verifyResult.message || 'Invalid QR Code' });
        return;
      }

      if (verifyResult.alreadyAttended) {
        toast.error('Attendance already marked for this participant');
        setScannedData({
          error: 'Already Attended',
          ...verifyResult
        });
        return;
      }

      // Mark attendance
      const result = await scanQRCode({ qrCode });
      toast.success('Attendance marked successfully!');
      setScannedData({
        success: true,
        ...result
      });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to scan QR code';
      toast.error(message);
      setScannedData({ error: message });
    } finally {
      setVerifying(false);
    }
  };

  const handleError = (error) => {
    console.error('Scanner error:', error);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          QR Code Scanner
        </h2>

        {verifying && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-center">
            <p className="text-blue-700">Verifying QR code...</p>
          </div>
        )}

        <QRScanner onScan={handleScan} onError={handleError} />
      </div>

      {/* Scanned Result */}
      {scannedData && (
        <div className={`rounded-lg shadow-lg p-6 ${
          scannedData.success 
            ? 'bg-green-50 border-2 border-green-200' 
            : 'bg-red-50 border-2 border-red-200'
        }`}>
          <div className="flex items-center justify-center mb-4">
            {scannedData.success ? (
              <CheckCircle className="h-16 w-16 text-green-600" />
            ) : (
              <XCircle className="h-16 w-16 text-red-600" />
            )}
          </div>

          <h3 className={`text-2xl font-bold text-center mb-4 ${
            scannedData.success ? 'text-green-800' : 'text-red-800'
          }`}>
            {scannedData.success ? 'Attendance Marked!' : 'Verification Failed'}
          </h3>

          {scannedData.error && (
            <p className="text-center text-red-700 font-medium mb-4">
              {scannedData.error}
            </p>
          )}

          {scannedData.participantDetails && (
            <div className="bg-white rounded-lg p-4 space-y-3">
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-600">Participant</p>
                  <p className="font-semibold text-gray-900">
                    {scannedData.participantDetails.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center">
                <Mail className="h-5 w-5 text-gray-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold text-gray-900">
                    {scannedData.participantDetails.email}
                  </p>
                </div>
              </div>

              {scannedData.participantDetails.phone && (
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-semibold text-gray-900">
                      {scannedData.participantDetails.phone}
                    </p>
                  </div>
                </div>
              )}

              {scannedData.participantDetails.department && (
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-gray-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Department</p>
                    <p className="font-semibold text-gray-900">
                      {scannedData.participantDetails.department}
                    </p>
                  </div>
                </div>
              )}

              {scannedData.attendance && (
                <div className="pt-3 border-t">
                  <p className="text-sm text-gray-600">Check-in Time</p>
                  <p className="font-semibold text-gray-900">
                    {formatDateTime(scannedData.attendance.checkInTime)}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={() => setScannedData(null)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Scan Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScannerInterface;
