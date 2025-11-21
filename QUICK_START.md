# Quick Start Guide - QR Event Registration System

## 🚀 Get Started in 5 Minutes

### Step 1: Start Backend
```bash
cd backend
npm run dev
```
✅ Backend running on http://localhost:5000

### Step 2: Start Frontend
```bash
cd frontend
npm run dev
```
✅ Frontend running on http://localhost:5173

### Step 3: Create Admin Account
```bash
cd backend
npm run create-admin
```
✅ Admin created: `admin@qrevents.com` / `Admin@123`

### Step 4: Login & Test
1. Open http://localhost:5173
2. Click "Login"
3. Enter admin credentials
4. Start creating events!

---

## 🔑 Test Accounts

Want to test all roles? Run:
```bash
cd backend
npm run create-test-users
```

**Test Credentials:**

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@test.com` | `Admin@123` |
| Organizer | `organizer@test.com` | `Organizer@123` |
| Participant | `participant@test.com` | `Participant@123` |

---

## 📋 Complete Testing Flow

### 1️⃣ Admin Creates Event
- Login as admin
- Dashboard → Create Event
- Fill event details (name, date, venue, capacity)
- Click "Create Event"
- Publish the event

### 2️⃣ Participant Registers
- Register new account (or use test participant)
- Browse events
- Click "Register" on event
- Submit registration form

### 3️⃣ Admin Approves
- Login as admin
- Navigate to "Registrations" tab
- Find pending registration
- Click "Approve"
- QR code generated automatically
- Email sent to participant

### 4️⃣ Participant Gets QR
- Login as participant
- Go to "My Registrations"
- View QR code
- Can download or show on phone

### 5️⃣ Organizer Scans
- Login as organizer
- Select event from dropdown
- Go to "Scanner" tab
- Click "Start Scanner"
- Scan participant's QR code
- Attendance marked! ✅

---

## ❓ FAQ

### Q: Why can't I register as admin?
**A:** Admin accounts are NOT available in public registration for security. Use `npm run create-admin` script instead.

### Q: How do I create more admin accounts?
**A:** Modify `backend/scripts/createAdmin.js` with new email/password and run the script again.

### Q: Can I test without creating an admin?
**A:** No, you need at least one admin account to create events. Run the create-admin script.

### Q: What if I forget admin password?
**A:** Delete the admin user from MongoDB and run `npm run create-admin` again.

### Q: QR scanner not working?
**A:** 
- Enable camera permissions in browser
- Use Chrome/Firefox (best compatibility)
- Test on localhost (camera requires secure context)

### Q: Email not sending?
**A:** Check `.env` file in backend folder:
- Set correct EMAIL_USER (your Gmail)
- Set EMAIL_PASS (Gmail app password, not regular password)
- Enable "Less secure apps" or use App Password in Gmail

### Q: Backend not connecting to MongoDB?
**A:** 
- Check MONGO_URI in `.env`
- Ensure MongoDB is running (if local)
- Check MongoDB Atlas whitelist (if cloud)

---

## 🎯 Key Features by Role

### Admin Can:
- ✅ Create/Edit/Delete events
- ✅ Publish/Unpublish events
- ✅ Approve/Reject registrations
- ✅ View all statistics
- ✅ Access all system data

### Organizer Can:
- ✅ Scan QR codes
- ✅ Mark attendance
- ✅ View attendance lists
- ✅ Refresh real-time data
- ✅ Select and manage events

### Participant Can:
- ✅ Browse events
- ✅ Register for events
- ✅ View registration status
- ✅ Download QR codes
- ✅ See my registrations

---

## 🛠️ Tech Stack

**Backend:** Node.js + Express + MongoDB + JWT  
**Frontend:** React + Vite + Redux + Tailwind CSS 4.0  
**QR Codes:** qrcode (backend) + html5-qrcode (frontend)  
**Email:** nodemailer

---

## 📱 URLs

- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000
- **API Docs:** http://localhost:5000/api

---

## 🆘 Need Help?

1. Check [README_UPDATED.md](./README_UPDATED.md) for full documentation
2. Check [ADMIN_SETUP.md](./ADMIN_SETUP.md) for admin setup details
3. Look at [todo.md](./todo.md) for implementation checklist
4. Open an issue in the repository

---

## ✅ Verification Checklist

Before reporting issues, verify:

- [ ] MongoDB is connected (check backend terminal)
- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] Admin account created
- [ ] Browser has no console errors
- [ ] Camera permissions enabled (for QR scanner)
- [ ] Email credentials configured (for notifications)

---

## 🎉 You're All Set!

Start creating events and managing registrations with QR codes!

**Default Admin Login:**
- Email: `admin@qrevents.com`
- Password: `Admin@123`

**Remember to change the password after first login!**
