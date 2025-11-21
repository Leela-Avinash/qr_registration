import { useState, useEffect } from 'react';
import { FileText, Download, Users, CheckCircle, XCircle, Clock, TrendingUp } from 'lucide-react';
import { getEventReport, downloadEventReport } from '../../services/eventService';
import Loader from '../common/Loader';
import toast from 'react-hot-toast';

const EventReports = ({ events }) => {
  const [selectedEvent, setSelectedEvent] = useState(events[0]?._id || '');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (selectedEvent) {
      fetchReport();
    }
  }, [selectedEvent]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await getEventReport(selectedEvent);
      setReportData(data);
    } catch (error) {
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!reportData) return;
    
    setDownloading(true);
    try {
      await downloadEventReport(selectedEvent, reportData.event.name);
      toast.success('Report downloaded successfully!');
    } catch (error) {
      toast.error('Failed to download report');
    } finally {
      setDownloading(false);
    }
  };

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Events Available</h3>
        <p className="text-gray-600">Create events to generate reports.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Event Selector */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Event Reports</h2>
          </div>
          {reportData && (
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-5 w-5" />
              {downloading ? 'Downloading...' : 'Download PDF'}
            </button>
          )}
        </div>

        <select
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {events.map((event) => (
            <option key={event._id} value={event._id}>
              {event.name} - {new Date(event.eventDate).toLocaleDateString()}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : reportData ? (
        <>
          {/* Event Info */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">{reportData.event.name}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Date</p>
                <p className="font-semibold">{new Date(reportData.event.eventDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-gray-600">Time</p>
                <p className="font-semibold">{reportData.event.startTime} - {reportData.event.endTime}</p>
              </div>
              <div>
                <p className="text-gray-600">Venue</p>
                <p className="font-semibold">{reportData.event.venue}</p>
              </div>
            </div>
          </div>

          {/* Key Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-600 text-sm">Total Registrations</p>
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{reportData.statistics.totalRegistrations}</p>
              <div className="mt-2 text-xs text-gray-500">
                <span className="text-green-600">✓ {reportData.statistics.approvedRegistrations} Approved</span>
                {' · '}
                <span className="text-yellow-600">⏳ {reportData.statistics.pendingRegistrations} Pending</span>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-600 text-sm">Total Attendance</p>
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{reportData.statistics.totalAttendance}</p>
              <p className="mt-2 text-xs text-gray-500">
                Out of {reportData.statistics.approvedRegistrations} approved
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-600 text-sm">Attendance Rate</p>
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{reportData.statistics.attendanceRate}%</p>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full"
                  style={{ width: `${reportData.statistics.attendanceRate}%` }}
                />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-600 text-sm">No-Shows</p>
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{reportData.statistics.noShowCount}</p>
              <p className="mt-2 text-xs text-gray-500">
                {reportData.statistics.approvedRegistrations > 0
                  ? ((reportData.statistics.noShowCount / reportData.statistics.approvedRegistrations) * 100).toFixed(1)
                  : 0}% of approved
              </p>
            </div>
          </div>

          {/* Department-wise Breakdown */}
          {Object.keys(reportData.departmentStats).length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Department-wise Breakdown</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Department
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Registered
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Attended
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Attendance Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {Object.entries(reportData.departmentStats).map(([dept, stats]) => (
                      <tr key={dept}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {dept}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {stats.registered}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {stats.attended}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {stats.registered > 0
                            ? ((stats.attended / stats.registered) * 100).toFixed(1)
                            : 0}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recent Registrations */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Recent Registrations ({reportData.registrations.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Attended
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reportData.registrations.slice(0, 10).map((reg) => {
                    const attended = reportData.attendanceRecords.some(
                      att => att.participant?._id === reg.participant?._id
                    );
                    return (
                      <tr key={reg._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {reg.participant?.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {reg.participant?.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {reg.participant?.department || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            reg.status === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : reg.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {reg.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {attended ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-400" />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {reportData.registrations.length > 10 && (
              <p className="mt-4 text-sm text-gray-600 text-center">
                Showing 10 of {reportData.registrations.length} registrations. Download PDF for full list.
              </p>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};

export default EventReports;
