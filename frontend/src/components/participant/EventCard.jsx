import { Calendar, MapPin, Clock, Users, Tag, CheckCircle } from 'lucide-react';
import { formatDate, getStatusColor, isRegistrationOpen } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { useState } from 'react';

const EventCard = ({ event, onRegister, isRegistered }) => {
  const [registering, setRegistering] = useState(false);
  const registrationOpen = isRegistrationOpen(event);

  const handleRegisterClick = async () => {
    setRegistering(true);
    try {
      await onRegister(event);
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition overflow-hidden">
      {event.posterImage && (
        <img
          src={event.posterImage}
          alt={event.name}
          className="w-full h-48 object-cover"
        />
      )}
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <span className={`${getStatusColor(event.status)} text-white text-xs px-2 py-1 rounded-full`}>
            {event.status}
          </span>
          <span className="flex items-center text-sm text-gray-600">
            <Tag className="h-4 w-4 mr-1" />
            {event.category}
          </span>
        </div>

        <h3 className="text-xl font-semibold mb-2 text-gray-900">{event.name}</h3>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <Calendar className="h-4 w-4 mr-2" />
            {formatDate(event.eventDate)}
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="h-4 w-4 mr-2" />
            {event.startTime} - {event.endTime}
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="h-4 w-4 mr-2" />
            {event.venue}
          </div>

          {event.maxParticipants > 0 && (
            <div className="flex items-center text-sm text-gray-600">
              <Users className="h-4 w-4 mr-2" />
              Max Participants: {event.maxParticipants}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Link
            to={`/events/${event._id}`}
            className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition text-center text-sm font-medium"
          >
            View Details
          </Link>
          
          {isRegistered ? (
            <button
              disabled
              className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg cursor-not-allowed text-sm font-medium flex items-center justify-center gap-2"
            >
              <CheckCircle className="h-4 w-4" />
              Registered
            </button>
          ) : registrationOpen && onRegister ? (
            <button
              onClick={handleRegisterClick}
              disabled={registering}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {registering ? 'Registering...' : 'Register'}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default EventCard;
