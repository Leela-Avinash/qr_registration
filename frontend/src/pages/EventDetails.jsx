import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Calendar, MapPin, Clock, Users, Tag, User, ArrowLeft, CheckCircle } from 'lucide-react';
import { getEventById } from '../services/eventService';
import { registerForEvent } from '../services/registrationService';
import { formatDate, formatDateTime, isRegistrationOpen } from '../utils/helpers';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { registrations } = useSelector((state) => state.registrations);
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    setLoading(true);
    try {
      const data = await getEventById(id);
      setEvent(data);
    } catch (error) {
      toast.error('Failed to load event details');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!user) {
      toast.error('Please login to register');
      navigate('/login');
      return;
    }

    setRegistering(true);
    try {
      await registerForEvent({ eventId: event._id });
      toast.success('Registration successful! Awaiting admin approval.');
      navigate('/participant/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
    } finally {
      setRegistering(false);
    }
  };

  const isAlreadyRegistered = registrations?.some(
    (reg) => (reg.event?._id === id || reg.event === id) && reg.status !== 'rejected'
  );

  const registrationOpen = event && isRegistrationOpen(event);

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Event Not Found</h2>
          <p className="text-gray-600 mb-4">The event you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back
        </button>

        {/* Event Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Event Image */}
          {event.posterImage && (
            <img
              src={event.posterImage}
              alt={event.name}
              className="w-full h-64 object-cover"
            />
          )}

          {/* Event Content */}
          <div className="p-8">
            {/* Status Badge */}
            <div className="flex items-center justify-between mb-4">
              <span className={`${
                event.status === 'published' 
                  ? 'bg-green-500' 
                  : event.status === 'draft' 
                  ? 'bg-gray-500' 
                  : 'bg-red-500'
              } text-white text-sm px-3 py-1 rounded-full`}>
                {event.status.toUpperCase()}
              </span>
              <span className="flex items-center text-sm text-gray-600">
                <Tag className="h-4 w-4 mr-1" />
                {event.category}
              </span>
            </div>

            {/* Event Title */}
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{event.name}</h1>

            {/* Event Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-4">
                <div className="flex items-start">
                  <Calendar className="h-5 w-5 text-blue-600 mr-3 mt-1 shrink-0" />
                  <div>
                    <p className="text-sm text-gray-600">Event Date</p>
                    <p className="text-gray-900 font-medium">{formatDate(event.eventDate)}</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <Clock className="h-5 w-5 text-blue-600 mr-3 mt-1 shrink-0" />
                  <div>
                    <p className="text-sm text-gray-600">Time</p>
                    <p className="text-gray-900 font-medium">
                      {event.startTime} - {event.endTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <MapPin className="h-5 w-5 text-blue-600 mr-3 mt-1 shrink-0" />
                  <div>
                    <p className="text-sm text-gray-600">Venue</p>
                    <p className="text-gray-900 font-medium">{event.venue}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {event.maxParticipants > 0 && (
                  <div className="flex items-start">
                    <Users className="h-5 w-5 text-blue-600 mr-3 mt-1 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Max Participants</p>
                      <p className="text-gray-900 font-medium">{event.maxParticipants}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start">
                  <Calendar className="h-5 w-5 text-blue-600 mr-3 mt-1 shrink-0" />
                  <div>
                    <p className="text-sm text-gray-600">Registration Deadline</p>
                    <p className="text-gray-900 font-medium">
                      {formatDate(event.registrationDeadline)}
                    </p>
                  </div>
                </div>

                {event.organizer && (
                  <div className="flex items-start">
                    <User className="h-5 w-5 text-blue-600 mr-3 mt-1 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Organized By</p>
                      <p className="text-gray-900 font-medium">
                        {event.organizer.name || 'Admin'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">About This Event</h2>
              <p className="text-gray-600 whitespace-pre-line">{event.description}</p>
            </div>

            {/* Eligibility Criteria */}
            {event.eligibilityCriteria && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Eligibility Criteria</h2>
                <p className="text-gray-600 whitespace-pre-line">{event.eligibilityCriteria}</p>
              </div>
            )}

            {/* Registration Button */}
            <div className="border-t pt-6">
              {!user ? (
                <button
                  onClick={() => navigate('/login')}
                  className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  Login to Register
                </button>
              ) : isAlreadyRegistered ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                  <span className="text-green-700 font-medium">Already Registered</span>
                </div>
              ) : registrationOpen ? (
                <button
                  onClick={handleRegister}
                  disabled={registering}
                  className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {registering ? 'Registering...' : 'Register for Event'}
                </button>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                  <span className="text-red-700 font-medium">Registration Closed</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
