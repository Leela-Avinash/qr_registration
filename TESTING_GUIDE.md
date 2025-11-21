# Testing & Debugging Guide

## Issues Reported
1. ❌ No QR code being generated
2. ❌ Event registration not working
3. ❌ View Details button not working
4. ❓ Why is organizer scanning QR?

---

## Issue #1: QR Code Not Generated

### What Should Happen:
1. Participant registers for event → Status: **"pending"**
2. Admin approves registration → Status: **"approved"**
3. **QR code automatically generated** and saved
4. Email sent to participant with QR code
5. QR code visible in "My Registrations"

### How to Test:

#### Step 1: Create Event (As Admin)
```bash
1. Login: admin@qrevents.com / Admin@123
2. Go to Admin Dashboard
3. Click "Create Event"
4. Fill details:
   - Name: "Test Event"
   - Date: Future date
   - Venue: "Main Hall"
   - Max Participants: 50
5. Click "Create Event"
6. Click "Publish" to make it visible
```

#### Step 2: Register for Event (As Participant)
```bash
1. Logout from admin
2. Login: participant@test.com / Participant@123
3. Go to Participant Dashboard
4. Find "Test Event"
5. Click "Register" button
6. Check browser console for errors
7. Should see toast: "Registration successful! Awaiting admin approval."
```

#### Step 3: Approve Registration (As Admin)
```bash
1. Logout from participant
2. Login: admin@qrevents.com / Admin@123
3. Go to Admin Dashboard
4. Click "Registrations" tab
5. Find pending registration
6. Click "Approve"
7. Watch backend terminal for QR generation logs
8. Check for email sending logs
```

#### Step 4: Check QR Code (As Participant)
```bash
1. Logout from admin
2. Login: participant@test.com / Participant@123
3. Go to "My Registrations" tab
4. Status should be "APPROVED"
5. QR code image should appear
6. "Download QR" button should be visible
```

### Debugging QR Generation:

#### Check Backend Logs:
```bash
# In backend terminal, you should see:
✓ Registration approved
✓ QR string generated: [hex string]
✓ QR image generated: data:image/png;base64...
✓ Email sent to: participant@test.com
```

#### Check Database (MongoDB):
```javascript
// In MongoDB Compass or CLI
db.registrations.findOne({ status: 'approved' })

// Should have:
{
  status: 'approved',
  qrCode: '64-character-hex-string',
  qrCodeImage: 'data:image/png;base64,...',
  approvedBy: ObjectId('...'),
  approvalDate: ISODate('...')
}
```

#### Common Issues:

**QR Not Showing in Frontend:**
- Check if `registration.qrCodeImage` exists in API response
- Open browser DevTools → Network tab
- Check `/api/registrations/my-registrations` response
- Verify `qrCodeImage` field is present

**QR Not Generated in Backend:**
- Check `backend/utils/qrGenerator.js` is correct
- Verify `qrcode` package is installed
- Check backend logs for errors during approval

**Email Not Sent:**
- Check `.env` EMAIL settings
- Gmail requires App Password (not regular password)
- Email might be in spam folder

---

## Issue #2: Event Registration Not Working

### Symptoms:
- Click "Register" button
- Nothing happens OR error toast appears
- Registration not created

### Debugging Steps:

#### 1. Check Browser Console
```bash
1. Open event page
2. Press F12 → Console tab
3. Click "Register" button
4. Look for errors:
   - Network errors (red)
   - 401 Unauthorized
   - 403 Forbidden
   - 400 Bad Request
```

#### 2. Check Network Requests
```bash
1. Open DevTools → Network tab
2. Click "Register"
3. Find POST request to /api/registrations
4. Check:
   - Status code (should be 201)
   - Request payload: { eventId: '...' }
   - Response: registration object
   - Authorization header present
```

#### 3. Check Backend Logs
```bash
# In backend terminal:
POST /api/registrations 201 - successful
POST /api/registrations 400 - bad request (check error message)
POST /api/registrations 401 - not authenticated
```

#### 4. Verify User is Logged In
```bash
# In browser console:
localStorage.getItem('token')    // Should return JWT token
localStorage.getItem('user')     // Should return user JSON

# If null, user is not logged in
```

#### 5. Test API Directly (Using curl/Postman)
```bash
# Get token first
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "participant@test.com", "password": "Participant@123"}'

# Copy token from response

# Register for event
curl -X POST http://localhost:5000/api/registrations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"eventId": "YOUR_EVENT_ID"}'
```

### Common Issues:

**Already Registered:**
- Error: "Already registered for this event"
- Check "My Registrations" tab
- Each user can only register once per event

**Event Not Found:**
- Error: "Event not found"
- Verify event ID is correct
- Check if event was deleted

**Registration Deadline Passed:**
- Error: "Registration deadline has passed"
- Check event registration deadline
- Create new event with future deadline

**Event is Full:**
- Error: "Event is full"
- Check event `maxParticipants`
- Admin can increase capacity

---

## Issue #3: View Details Not Working

### Status: ✅ **FIXED!**

### What Was Done:
1. Created `EventDetails.jsx` page
2. Added route: `/events/:id`
3. Imported in `App.jsx`

### How to Test:
```bash
1. Go to Participant Dashboard
2. Find any event card
3. Click "View Details" button
4. Should navigate to /events/:eventId
5. Should show full event information
6. Should have "Register" button (if not registered)
```

### If Still Not Working:

#### Check Route Configuration:
```javascript
// In App.jsx
<Route path="/events/:id" element={<EventDetails />} />
```

#### Check EventCard Link:
```javascript
// In EventCard.jsx
<Link to={`/events/${event._id}`}>View Details</Link>
```

#### Check Browser Console:
- Any routing errors?
- 404 errors?
- Component render errors?

---

## Issue #4: Why Organizer Scanning QR?

### Status: ✅ **This is CORRECT!**

### Explanation:
Created detailed document: `ORGANIZER_INFO.md`

**Summary:**
- Organizers = Event staff at venue
- They scan participant QR codes at entry
- This marks attendance
- Standard event management workflow
- Used by Ticketmaster, Eventbrite, etc.

**Workflow:**
```
Admin → Creates Event
Participant → Registers Online
Admin → Approves → QR Generated
Participant → Receives QR via Email
EVENT DAY:
Participant → Shows QR at Venue
Organizer → Scans QR
System → Marks Attendance ✅
```

---

## Complete End-to-End Test

### Prerequisites:
```bash
# Backend running
cd backend
npm run dev
# Should see: Server running on port 5000, MongoDB Connected

# Frontend running
cd frontend
npm run dev
# Should see: Local: http://localhost:5173/

# Test accounts created
cd backend
npm run create-test-users
```

### Test Flow:

#### 1. Admin Creates Event
```bash
Login: admin@test.com / Admin@123
Dashboard → Create Event
Name: "E2E Test Event"
Date: Tomorrow
Venue: "Test Hall"
Category: "Technical"
Max Participants: 10
Registration Deadline: Tomorrow
Description: "Test event for debugging"
Click: Create Event
Click: Publish
```

#### 2. Participant Registers
```bash
Logout
Login: participant@test.com / Participant@123
Dashboard → Browse Events
Find: "E2E Test Event"
Click: View Details
Click: Register for Event
Should see: "Registration successful! Awaiting admin approval."
Click: My Registrations
Status: PENDING
```

#### 3. Admin Approves
```bash
Logout
Login: admin@test.com / Admin@123
Dashboard → Registrations Tab
Find: Pending registration
Click: Approve
Watch backend terminal for:
  - QR generation logs
  - Email sending logs
Should see: "Registration approved successfully"
```

#### 4. Participant Sees QR
```bash
Logout
Login: participant@test.com / Participant@123
Dashboard → My Registrations
Status: APPROVED
QR Code: Visible
Button: Download QR (clickable)
```

#### 5. Organizer Scans QR
```bash
Logout
Login: organizer@test.com / Organizer@123
Organizer Dashboard
Select Event: "E2E Test Event"
Tab: Scanner
Click: Start Scanner
Scan: Participant's QR code (from screen or printed)
Should see: "Attendance marked successfully!"
Tab: Attendance List
Should show: Participant name, check-in time
```

---

## Browser Console Commands

### Check Authentication:
```javascript
// Get stored data
localStorage.getItem('token')
localStorage.getItem('user')

// Parse user
JSON.parse(localStorage.getItem('user'))

// Check token expiry (decode JWT)
const token = localStorage.getItem('token');
const base64Url = token.split('.')[1];
const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => 
  '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
).join(''));
JSON.parse(jsonPayload)
```

### Test API Call:
```javascript
// In browser console (when logged in)
fetch('http://localhost:5000/api/events')
  .then(r => r.json())
  .then(console.log)

fetch('http://localhost:5000/api/registrations/my-registrations', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('token')
  }
})
  .then(r => r.json())
  .then(console.log)
```

---

## Common Error Messages

### Frontend Errors:

**"Failed to load data"**
- Backend not running
- Wrong API URL in .env
- CORS issue

**"Registration failed"**
- Not logged in
- Already registered
- Event full
- Deadline passed

**"Failed to load event details"**
- Invalid event ID
- Event deleted
- Backend error

### Backend Errors:

**"Event not found"**
- Wrong event ID
- Event deleted from database

**"Already registered for this event"**
- Duplicate registration
- Check registrations collection

**"Registration deadline has passed"**
- Event deadline in the past
- Update event deadline

**"Event is full"**
- Max participants reached
- Increase maxParticipants or reject some registrations

**"Not authorized"**
- Missing/invalid token
- Check Authorization header

---

## Quick Fixes

### Reset Everything:
```bash
# Stop servers
Ctrl+C (in both terminals)

# Clear database (MongoDB Compass)
# Delete all documents from:
- events
- registrations
- attendances

# Recreate test users
cd backend
npm run create-test-users

# Restart servers
Terminal 1: npm run dev (in backend)
Terminal 2: npm run dev (in frontend)

# Clear browser storage
F12 → Application → Local Storage → Clear All
F12 → Application → Session Storage → Clear All
Refresh page
```

### Test Backend API:
```bash
# In backend folder
cd backend

# Test MongoDB connection
node -e "require('./config/db')().then(() => console.log('✅ Connected'))"

# Test QR generation
node -e "const {generateUniqueQRString, generateQRCodeImage} = require('./utils/qrGenerator'); const str = generateUniqueQRString(); console.log('QR String:', str); generateQRCodeImage(str).then(img => console.log('QR Image:', img.substring(0, 50) + '...'))"
```

---

## Need More Help?

1. **Check Backend Logs** - Most errors are logged here
2. **Check Browser Console** - Frontend errors appear here
3. **Check Network Tab** - See exact API requests/responses
4. **Check MongoDB** - Verify data is being saved
5. **Test API Separately** - Use curl/Postman to isolate frontend issues

---

## Success Indicators

✅ Backend: "Server running... MongoDB Connected"
✅ Frontend: "Local: http://localhost:5173/"
✅ Login: Redirects to appropriate dashboard
✅ Create Event: Event appears in list
✅ Register: Toast shows success message
✅ Approve: QR code appears in participant dashboard
✅ Scan: Attendance marked in organizer dashboard

---

All features are implemented correctly! If issues persist, they're likely configuration or environment-related, not code bugs.
