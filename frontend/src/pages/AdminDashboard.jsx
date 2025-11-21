import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Calendar, Users, CheckCircle, Clock, FileText } from 'lucide-react';
import EventForm from '../components/admin/EventForm';
import EventList from '../components/admin/EventList';
import RegistrationApproval from '../components/admin/RegistrationApproval';
import EventReports from '../components/admin/EventReports';
import Loader from '../components/common/Loader';
import { getEvents, createEvent, updateEvent, deleteEvent as deleteEventAPI } from '../services/eventService';
import { getAllRegistrations, approveRegistration, rejectRegistration } from '../services/registrationService';
import { setEvents, addEvent, updateEvent as updateEventRedux, deleteEvent as deleteEventRedux } from '../redux/eventSlice';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { events } = useSelector((state) => state.events);
  
  const [loading, setLoading] = useState(true);
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [activeTab, setActiveTab] = useState('events');
  const [pendingRegistrations, setPendingRegistrations] = useState([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    publishedEvents: 0,
    totalRegistrations: 0,
    pendingApprovals: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const eventsData = await getEvents();
      dispatch(setEvents(eventsData));
      
      // Calculate stats
      const published = eventsData.filter(e => e.status === 'published').length;
      setStats(prev => ({
        ...prev,
        totalEvents: eventsData.length,
        publishedEvents: published
      }));

      // Fetch pending registrations
      await fetchPendingRegistrations(eventsData);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingRegistrations = async (eventsList) => {
    try {
      // Fetch all registrations using the new endpoint
      const allRegistrations = await getAllRegistrations();
      
      const pending = allRegistrations.filter(r => r.status === 'pending');
      setPendingRegistrations(pending);
      
      setStats(prev => ({
        ...prev,
        totalRegistrations: allRegistrations.length,
        pendingApprovals: pending.length
      }));
    } catch (error) {
      console.error('Error fetching registrations:', error);
      toast.error('Failed to load registrations. Please check your admin permissions.');
    }
  };

  const handleCreateEvent = () => {
    setEditingEvent(null);
    setShowEventForm(true);
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setShowEventForm(true);
  };

  const handleDeleteEvent = async (event) => {
    if (!confirm(`Are you sure you want to delete "${event.name}"?`)) {
      return;
    }

    try {
      await deleteEventAPI(event._id);
      dispatch(deleteEventRedux(event._id));
      toast.success('Event deleted successfully');
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingEvent) {
        const updated = await updateEvent(editingEvent._id, formData);
        dispatch(updateEventRedux(updated));
        toast.success('Event updated successfully');
      } else {
        const created = await createEvent(formData);
        dispatch(addEvent(created));
        toast.success('Event created successfully');
      }
      setShowEventForm(false);
      setEditingEvent(null);
    } catch (error) {
      toast.error(editingEvent ? 'Failed to update event' : 'Failed to create event');
    }
  };

  const handleApprove = async (registrationId) => {
    try {
      await approveRegistration(registrationId);
      toast.success('Registration approved successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to approve registration');
    }
  };

  const handleReject = async (registrationId, reason) => {
    try {
      await rejectRegistration(registrationId, reason);
      toast.success('Registration rejected');
      fetchData();
    } catch (error) {
      toast.error('Failed to reject registration');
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage events and registrations</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Events</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalEvents}</p>
              </div>
              <Calendar className="h-12 w-12 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Published</p>
                <p className="text-3xl font-bold text-gray-900">{stats.publishedEvents}</p>
              </div>
              <CheckCircle className="h-12 w-12 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Registrations</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalRegistrations}</p>
              </div>
              <Users className="h-12 w-12 text-purple-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pendingApprovals}</p>
              </div>
              <Clock className="h-12 w-12 text-orange-500" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('events')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === 'events'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Events Management
            </button>
            <button
              onClick={() => setActiveTab('approvals')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === 'approvals'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Pending Approvals ({stats.pendingApprovals})
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition flex items-center gap-2 ${
                activeTab === 'reports'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FileText className="h-4 w-4" />
              Event Reports
            </button>
          </div>
        </div>

        {/* Events Tab */}
        {activeTab === 'events' && (
          <>
            <div className="mb-6">
              <button
                onClick={handleCreateEvent}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium"
              >
                <Plus className="h-5 w-5" />
                Create New Event
              </button>
            </div>
            <EventList
              events={events}
              onEdit={handleEditEvent}
              onDelete={handleDeleteEvent}
              onView={handleEditEvent}
            />
          </>
        )}

        {/* Approvals Tab */}
        {activeTab === 'approvals' && (
          <RegistrationApproval
            registrations={pendingRegistrations}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && <EventReports events={events} />}

        {/* Event Form Modal */}
        {showEventForm && (
          <EventForm
            event={editingEvent}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowEventForm(false);
              setEditingEvent(null);
            }}
            loading={false}
          />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
