╔══════════════════════════════════════════╗
║        CONNECTIFY — SETUP GUIDE         ║
╚══════════════════════════════════════════╝

FOLDER STRUCTURE:
  connectify/
  ├── index.html          ← Open this in browser
  ├── app.py              ← Flask backend
  ├── css/
  │   ├── variables.css
  │   ├── landing.css
  │   ├── auth.css
  │   ├── profile.css
  │   └── chat.css
  └── js/
      ├── app.js          ← Global state, router, utilities
      ├── login.js        ← Login, logout, auto-login
      ├── register.js     ← Registration + activation
      ├── profile.js      ← Profile render, skills edit, network
      └── chat.js         ← Real-time chat

══════════════════════════════════════════
  STEP 1: Install Python packages
══════════════════════════════════════════
  pip install flask flask-cors

══════════════════════════════════════════
  STEP 2: Start the backend
══════════════════════════════════════════
  python app.py
  → Runs on http://localhost:5000

══════════════════════════════════════════
  STEP 3: Open the website
══════════════════════════════════════════
  Open index.html in your browser
  (Chrome / Edge recommended)

══════════════════════════════════════════
  FEATURES
══════════════════════════════════════════
  ✅ Landing page (hero, stats, services, how-it-works)
  ✅ Student registration (full form)
  ✅ Employee registration (full form)
  ✅ Account activation (token-based, one-click)
  ✅ Login with role selector (Student/Employee)
  ✅ Auto-login on page refresh
  ✅ Profile dashboard with sidebar tabs
  ✅ Skills editing (add/remove, saved to backend)
  ✅ AI opportunity matching (scored by skill overlap)
  ✅ Talent pipeline for employees
  ✅ Suggested connections (right panel)
  ✅ Network tab (view all users, connect/chat)
  ✅ Real-time chat (3-second polling)
  ✅ Quick chat modal from profile
  ✅ Full chat page
  ✅ Change password
  ✅ Delete account
  ✅ Logout
  ✅ Passwords hashed (SHA-256)
  ✅ Data saved in users.json / chats.json

