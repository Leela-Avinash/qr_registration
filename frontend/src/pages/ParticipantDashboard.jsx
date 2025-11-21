import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar, Search, Filter } from 'lucide-react';
import EventCard from '../components/participant/EventCard';
import MyRegistrations from '../components/participant/MyRegistrations';
import Loader from '../components/common/Loader';
import { getEvents } from '../services/eventService';
import { getMyRegistrations, registerForEvent } from '../services/registrationService';
import { setEvents } from '../redux/eventSlice';
import { setRegistrations, addRegistration } from '../redux/registrationSlice';
import toast from 'react-hot-toast';
import { EVENT_CATEGORIES } from '../utils/constants';

const ParticipantDashboard = () => {
  const dispatch = useDispatch();
  const { events } = useSelector((state) => state.events);
  const { registrations } = useSelector((state) => state.registrations);
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('events');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('published');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [eventsData, registrationsData] = await Promise.all([
        getEvents({ status: 'published' }),
        getMyRegistrations()
      ]);
      
      dispatch(setEvents(eventsData));
      dispatch(setRegistrations(registrationsData));
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    try {
      const data = await registerForEvent({ eventId: event._id });
      dispatch(addRegistration(data));
      toast.success('Registration successful! Awaiting admin approval.');
      fetchData(); // Refresh data
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
    }
  };

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || event.category === categoryFilter;
    const matchesStatus = !statusFilter || event.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const isEventRegistered = (eventId) => {
    return registrations?.some(reg => 
      (reg.event?._id === eventId || reg.event === eventId) && 
      reg.status !== 'rejected'
    );
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Participant Dashboard</h1>
          <p className="text-gray-600">Browse events and manage your registrations</p>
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
              <Calendar className="inline-block h-5 w-5 mr-2" />
              Browse Events
            </button>
            <button
              onClick={() => setActiveTab('registrations')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === 'registrations'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Registrations ({registrations.length})
            </button>
          </div>
        </div>

        {/* Events Tab */}
        {activeTab === 'events' && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-md p-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Search events..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                  >
                    <option value="">All Categories</option>
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => {
                    setSearchTerm('');
                    setCategoryFilter('');
                    setStatusFilter('published');
                  }}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {/* Events Grid */}
            {filteredEvents.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Events Found</h3>
                <p className="text-gray-600">Try adjusting your filters or check back later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map((event) => (
                  <EventCard 
                    key={event._id} 
                    event={event} 
                    onRegister={handleRegister}
                    isRegistered={isEventRegistered(event._id)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Registrations Tab */}
        {activeTab === 'registrations' && (
          <MyRegistrations registrations={registrations} />
        )}
      </div>
    </div>
  );
};

export default ParticipantDashboard;
