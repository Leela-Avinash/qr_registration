# QR-Based Event Registration System

## Problem Statement

Universities frequently organize academic, cultural, technical, and extracurricular events that require efficient registration and participant management. The current process of handling event registrations is often manual or based on simple online forms, leading to issues such as duplicate registrations, delays in verification, difficulty in managing participant data, and lack of real-time attendance tracking.

This QR-Based Event Registration System automates the registration, verification, and attendance process using QR codes, ensuring faster check-ins, eliminating manual errors, and providing organizers with accurate participant data.

---

## Features

### Admin/Event Coordinator
- ✅ Create and manage events with complete details
- ✅ Approve or reject participant registrations
- ✅ Generate unique QR codes for each approved participant
- ✅ Track attendance in real-time via QR code scanning
- ✅ Access comprehensive event statistics and reports

### Organizers/Volunteers
- ✅ Scan QR codes at event entry points
- ✅ Verify participant details instantly during check-in
- ✅ View real-time attendance lists
- ✅ Mark attendance for participants

### Participants (Students/Faculty/Guests)
- ✅ Browse and register for university events
- ✅ Receive confirmation email with unique QR code
- ✅ Present QR code (digital or printed) at venue for entry
- ✅ View registration status and event details

---

## Tech Stack

### Backend
- **Node.js** + **Express.js** - REST API server
- **MongoDB** + **Mongoose** - Database and ODM
- **JWT** - Authentication & Authorization
- **bcryptjs** - Password hashing
- **qrcode** - QR code generation
- **nodemailer** - Email notifications

### Frontend
- **React.js** + **Vite** - Modern frontend framework
- **Redux Toolkit** - State management
- **React Router DOM** - Client-side routing
- **Tailwind CSS 4.0** - Styling
- **html5-qrcode** - QR code scanning
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

---

## Project Structure

```
qr_scanner/
├── backend/
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── models/
│   │   ├── User.js                  # User schema
│   │   ├── Event.js                 # Event schema
│   │   ├── Registration.js          # Registration schema
│   │   └── Attendance.js            # Attendance schema
│   ├── controllers/
│   │   ├── authController.js        # Auth logic
│   │   ├── eventController.js       # Event CRUD
│   │   ├── registrationController.js # Registration logic
│   │   └── attendanceController.js  # Attendance tracking
│   ├── routes/
│   │   ├── auth.js                  # Auth routes
│   │   ├── events.js                # Event routes
│   │   ├── registrations.js         # Registration routes
│   │   └── attendance.js            # Attendance routes
│   ├── middleware/
│   │   ├── auth.js                  # JWT verification
│   │   ├── roleCheck.js             # Role-based access
│   │   └── errorHandler.js          # Error handling
│   ├── utils/
│   │   ├── qrGenerator.js           # QR code generation
│   │   ├── emailService.js          # Email sending
│   │   └── tokenGenerator.js        # JWT generation
│   ├── scripts/
│   │   ├── createAdmin.js           # Admin creation script
│   │   └── createTestUsers.js       # Test users script
│   ├── .env                         # Environment variables
│   ├── server.js                    # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/              # Shared components
│   │   │   ├── admin/               # Admin components
│   │   │   ├── organizer/           # Organizer components
│   │   │   └── participant/         # Participant components
│   │   ├── pages/
│   │   │   ├── Home.jsx             # Landing page
│   │   │   ├── Login.jsx            # Login page
│   │   │   ├── Register.jsx         # Registration page
│   │   │   ├── AdminDashboard.jsx   # Admin dashboard
│   │   │   ├── OrganizerDashboard.jsx # Organizer dashboard
│   │   │   └── ParticipantDashboard.jsx # Participant dashboard
│   │   ├── redux/
│   │   │   ├── store.js             # Redux store
│   │   │   ├── authSlice.js         # Auth state
│   │   │   ├── eventSlice.js        # Events state
│   │   │   └── registrationSlice.js # Registrations state
│   │   ├── services/
│   │   │   ├── api.js               # Axios instance
│   │   │   ├── authService.js       # Auth API calls
│   │   │   ├── eventService.js      # Event API calls
│   │   │   ├── registrationService.js # Registration API calls
│   │   │   └── attendanceService.js # Attendance API calls
│   │   ├── utils/
│   │   │   ├── constants.js         # App constants
│   │   │   └── helpers.js           # Helper functions
│   │   ├── App.jsx                  # Main app component
│   │   ├── main.jsx                 # Entry point
│   │   └── index.css                # Global styles
│   ├── .env                         # Environment variables
│   ├── package.json
│   └── vite.config.js
│
├── ADMIN_SETUP.md                    # Admin setup guide
├── README.md                         # This file
└── todo.md                           # Implementation checklist
```

---

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd qr_scanner
```

### 2. Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file (already exists in the project)
# Update the following variables if needed:
# - MONGO_URI (your MongoDB connection string)
# - JWT_SECRET (any secure random string)
# - EMAIL_USER (your email for nodemailer)
# - EMAIL_PASS (your email app password)

# Create admin account
npm run create-admin

# (Optional) Create test users for all roles
npm run create-test-users

# Start backend server
npm run dev
# Backend will run on http://localhost:5000
```

### 3. Frontend Setup

```bash
# Navigate to frontend folder (from project root)
cd frontend

# Install dependencies
npm install

# Start frontend development server
npm run dev
# Frontend will run on http://localhost:5173
```

---

## 🔐 Admin Account Setup

**Important:** Admin accounts are **NOT** available in public registration for security reasons.

### Why Admin is Not in Public Registration?
- **Security Risk:** Anyone could register as admin and gain full system control
- **Industry Standard:** Production systems always create admin accounts through secure channels
- **Data Protection:** Prevents unauthorized access to sensitive operations

### How to Create Admin Account

#### Method 1: Using Script (Recommended)
```bash
cd backend
npm run create-admin
```

**Default Admin Credentials:**
- Email: `admin@qrevents.com`
- Password: `Admin@123`
- Role: `admin`

⚠️ **Change password after first login!**

#### Method 2: Create Test Users (All Roles)
```bash
cd backend
npm run create-test-users
```

This creates three test accounts:
- **Admin:** `admin@test.com` / `Admin@123`
- **Organizer:** `organizer@test.com` / `Organizer@123`
- **Participant:** `participant@test.com` / `Participant@123`

For detailed admin setup instructions, see [ADMIN_SETUP.md](./ADMIN_SETUP.md)

---

## Usage

### 1. Start the Application

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

### 2. Access the Application

Open browser and navigate to: `http://localhost:5173`

### 3. Login with Different Roles

#### As Admin:
1. Login with admin credentials
2. Access: `http://localhost:5173/admin/dashboard`
3. Features:
   - View event statistics
   - Create/edit/delete events
   - Approve/reject registrations
   - Publish/unpublish events

#### As Organizer:
1. Login with organizer credentials
2. Access: `http://localhost:5173/organizer/dashboard`
3. Features:
   - Select event to manage
   - Scan participant QR codes
   - View and manage attendance list
   - Real-time attendance tracking

#### As Participant:
1. Register a new account (or use test participant)
2. Login with participant credentials
3. Access: `http://localhost:5173/participant/dashboard`
4. Features:
   - Browse available events
   - Register for events
   - View registration status
   - Download QR code after approval
   - View my registrations

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create event (Admin only)
- `PUT /api/events/:id` - Update event (Admin only)
- `DELETE /api/events/:id` - Delete event (Admin only)

### Registrations
- `GET /api/registrations` - Get all registrations
- `GET /api/registrations/event/:eventId` - Get registrations by event
- `GET /api/registrations/user/:userId` - Get user registrations
- `POST /api/registrations` - Register for event
- `PUT /api/registrations/:id/approve` - Approve registration (Admin only)
- `PUT /api/registrations/:id/reject` - Reject registration (Admin only)

### Attendance
- `POST /api/attendance/checkin` - Mark attendance via QR scan
- `GET /api/attendance/event/:eventId` - Get event attendance

---

## Testing Workflow

### Complete Test Flow

1. **Admin Tasks:**
   - Login as admin
   - Create a new event (set future date)
   - Publish the event

2. **Participant Tasks:**
   - Register a new participant account
   - Login as participant
   - Browse events and register for the event
   - Wait for admin approval

3. **Admin Approval:**
   - Login as admin
   - Navigate to registrations section
   - Approve the participant registration
   - QR code is automatically generated

4. **Participant Gets QR:**
   - Login as participant
   - Check "My Registrations"
   - Download/view QR code
   - Receive email with QR code

5. **Organizer Attendance:**
   - Login as organizer
   - Select the event
   - Use QR scanner to scan participant's QR code
   - Verify attendance is marked

---

## Environment Variables

### Backend (.env)
```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=30d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=QR Events <noreply@qrevents.com>
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Role-based access control (RBAC)
- ✅ Protected API routes
- ✅ Input validation
- ✅ CORS configuration
- ✅ Secure QR code generation with crypto
- ✅ Admin account isolation from public registration

---

## Future Enhancements

- [ ] Profile page for users
- [ ] Event details page with full information
- [ ] Public events browsing page
- [ ] Password reset functionality
- [ ] Two-factor authentication
- [ ] Event capacity limits
- [ ] Waiting list for full events
- [ ] Event categories and filtering
- [ ] Email templates customization
- [ ] SMS notifications integration
- [ ] Analytics dashboard
- [ ] Export attendance reports (PDF/Excel)
- [ ] Mobile app (React Native)

---

## Troubleshooting

### Backend won't start
- Check MongoDB connection string in `.env`
- Ensure MongoDB is running
- Verify port 5000 is not in use

### Frontend won't start
- Check Node.js version (v18+)
- Delete `node_modules` and reinstall
- Clear Vite cache: `npm run dev -- --force`

### Cannot login
- Verify backend is running on port 5000
- Check browser console for errors
- Verify credentials are correct

### QR Scanner not working
- Enable camera permissions in browser
- Use HTTPS in production (camera requires secure context)
- Test with different browsers

---

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## License

This project is licensed under the MIT License.

---

## Support

For issues and questions:
- Create an issue in the repository
- Email: support@qrevents.com

---

## Acknowledgments

- Built for university event management
- Implements modern web development practices
- Focuses on security and user experience
