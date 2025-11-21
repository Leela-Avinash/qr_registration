# Admin Account Setup Guide

## Why Admin is Not in Public Registration

**Security Best Practice:** Admin accounts are **never** created through public registration forms because:

1. **Privilege Escalation Risk** - Anyone could register as admin and gain full system control
2. **Data Security** - Malicious users could access/modify/delete all events and registrations
3. **Industry Standard** - Production systems always create admin accounts through secure channels

## How to Create Admin Accounts

### Method 1: Using the Admin Creation Script (Recommended)

Run the pre-built script to create an admin account:

```bash
cd backend
npm run create-admin
```

**Default Admin Credentials:**
- **Email:** `admin@qrevents.com`
- **Password:** `Admin@123`
- **Role:** `admin`

⚠️ **IMPORTANT:** Change the password immediately after first login!

---

### Method 2: Manual Database Creation

If you need to create a custom admin account, you can modify the script:

1. Open `backend/scripts/createAdmin.js`
2. Modify these fields:
```javascript
const adminUser = new User({
  name: 'Your Name',              // Change this
  email: 'youremail@example.com', // Change this
  password: 'YourPassword123',    // Change this
  role: 'admin',                  // Keep as 'admin'
  phone: '1234567890',            // Change this
  department: 'Administration'    // Change this
});
```
3. Run: `npm run create-admin`

---

### Method 3: Using MongoDB Compass/CLI

Direct database insert (password will be hashed by the model):

```javascript
db.users.insertOne({
  name: "System Admin",
  email: "admin@qrevents.com",
  password: "$2a$10$...", // Use bcrypt to hash your password first
  role: "admin",
  phone: "1234567890",
  department: "Administration",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

## Creating Additional Admin Accounts

To create more admin accounts:

1. **Option A:** Modify the script email and run again
2. **Option B:** Login as existing admin and add a "Create Admin" feature in the admin panel (future enhancement)
3. **Option C:** Manually insert into database

---

## Role Hierarchy

The system has three user roles:

| Role | Access Level | Capabilities |
|------|--------------|--------------|
| **Admin** | Full System Access | Create/edit/delete events, approve registrations, manage users, view all data |
| **Organizer** | Event-Level Access | Scan QR codes, mark attendance, view event registrations |
| **Participant** | Self-Service Access | Browse events, register for events, view own registrations |

---

## Security Recommendations

1. ✅ **Strong Password:** Use a complex password with uppercase, lowercase, numbers, and special characters
2. ✅ **Change Default Password:** Always change `Admin@123` after first login
3. ✅ **Limited Admin Accounts:** Create only necessary admin accounts
4. ✅ **Regular Audits:** Review admin actions periodically
5. ✅ **Two-Factor Authentication:** Consider adding 2FA in production (future enhancement)

---

## Testing Admin Login

1. Start the backend: `npm run dev` (in backend folder)
2. Start the frontend: `npm run dev` (in frontend folder)
3. Navigate to: `http://localhost:5173/login`
4. Enter credentials:
   - Email: `admin@qrevents.com`
   - Password: `Admin@123`
5. You'll be redirected to the admin dashboard at `/admin/dashboard`

---

## Admin Dashboard Features

Once logged in as admin, you can:

- ✅ **View Statistics:** Total events, published events, registrations, pending approvals
- ✅ **Create Events:** Add new events with all details
- ✅ **Edit Events:** Modify existing events
- ✅ **Delete Events:** Remove events from the system
- ✅ **Publish/Unpublish:** Control event visibility
- ✅ **Approve Registrations:** Review and approve participant registrations (triggers QR code generation)
- ✅ **Reject Registrations:** Decline participant registrations with reason

---

## Troubleshooting

### Script Error: "Admin already exists"
- The admin account is already created
- Use the existing credentials or delete the user from database and run script again

### Cannot Login
- Verify MongoDB is running
- Check backend server is running on port 5000
- Verify credentials are correct (case-sensitive)
- Check browser console for errors

### Password Reset (if forgotten)
- Run the script again (it will show existing admin email)
- Delete the admin user from MongoDB
- Run `npm run create-admin` again with new password

---

## Future Enhancements

Consider adding these features in production:

1. **Admin Panel User Management:** Create/edit/delete users through UI
2. **Password Reset Flow:** Email-based password reset
3. **Two-Factor Authentication:** SMS or app-based 2FA
4. **Audit Logs:** Track all admin actions
5. **Role-Based Permissions:** Granular permissions within admin role
6. **Session Management:** Automatic logout after inactivity
