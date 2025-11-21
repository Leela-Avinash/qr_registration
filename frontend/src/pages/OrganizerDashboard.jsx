import { useEffect, useState } from 'react';
import { QrCode, Users, Calendar as CalendarIcon, UserPlus } from 'lucide-react';
import ScannerInterface from '../components/organizer/ScannerInterface';
import AttendanceList from '../components/organizer/AttendanceList';
import OnSpotRegistration from '../components/organizer/OnSpotRegistration';
import Loader from '../components/common/Loader';
import { getEvents } from '../services/eventService';
import { getEventAttendance } from '../services/attendanceService';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/helpers';

const OrganizerDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attendanceList, setAttendanceList] = useState([]);
  const [activeTab, setActiveTab] = useState('scanner');

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      fetchAttendance(selectedEvent._id);
    }
  }, [selectedEvent]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await getEvents({ status: 'published' });
      setEvents(data);
      if (data.length > 0) {
        setSelectedEvent(data[0]);
      }
    } catch (error) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async (eventId) => {
    try {
      const data = await getEventAttendance(eventId);
      setAttendanceList(data);
    } catch (error) {
      toast.error('Failed to load attendance');
    }
  };

  const handleRefreshAttendance = () => {
    if (selectedEvent) {
      fetchAttendance(selectedEvent._id);
      toast.success('Attendance list refreshed');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Organizer Dashboard</h1>
          <p className="text-gray-600">Scan QR codes and manage event attendance</p>
        </div>

        {/* Event Selector */}
        {events.length > 0 ? (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Event
            </label>
            <select
              value={selectedEvent?._id || ''}
              onChange={(e) => {
                const event = events.find(ev => ev._id === e.target.value);
                setSelectedEvent(event);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.name} - {formatDate(event.eventDate)} - {event.venue}
                </option>
              ))}
            </select>

            {selectedEvent && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">{selectedEvent.name}</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Date: {formatDate(selectedEvent.eventDate)}</p>
                  <p>Time: {selectedEvent.startTime} - {selectedEvent.endTime}</p>
                  <p>Venue: {selectedEvent.venue}</p>
                  <p className="font-medium text-blue-700 mt-2">
                    Total Attendance: {attendanceList.length}
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center mb-6">
            <CalendarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Events Available</h3>
            <p className="text-gray-600">There are no published events to manage at the moment.</p>
          </div>
        )}

        {selectedEvent && (
          <>
            {/* Tabs */}
            <div className="mb-6 border-b border-gray-200">
              <div className="flex space-x-8">
                <button
                  onClick={() => setActiveTab('scanner')}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm transition flex items-center gap-2 ${
                    activeTab === 'scanner'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <QrCode className="h-5 w-5" />
                  QR Scanner
                </button>
                <button
                  onClick={() => setActiveTab('onspot')}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm transition flex items-center gap-2 ${
                    activeTab === 'onspot'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <UserPlus className="h-5 w-5" />
                  On-Spot Registration
                </button>
                <button
                  onClick={() => {
                    setActiveTab('attendance');
                    handleRefreshAttendance();
                  }}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm transition flex items-center gap-2 ${
                    activeTab === 'attendance'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Users className="h-5 w-5" />
                  Attendance List ({attendanceList.length})
                </button>
              </div>
            </div>

            {/* Scanner Tab */}
            {activeTab === 'scanner' && <ScannerInterface />}

            {/* On-Spot Registration Tab */}
            {activeTab === 'onspot' && <OnSpotRegistration events={events} />}

            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
              <>
                <div className="mb-4 flex justify-end">
                  <button
                    onClick={handleRefreshAttendance}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
                  >
                    Refresh List
                  </button>
                </div>
                <AttendanceList attendanceList={attendanceList} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default OrganizerDashboard;
