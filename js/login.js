"use strict";

/* ═══════════════════════════════════════
   LOGIN
═══════════════════════════════════════ */
async function handleLogin() {
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const pw    = document.getElementById("login-password").value;
  if (!email || !pw) { toast("Please enter email and password", "error"); return; }

  setLoading(true, "Signing you in…");
  try {
    const res  = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pw })
    });
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      window.currentUser = data;
      localStorage.setItem("userEmail", email);
      toast("Welcome back, " + data.name.split(" ")[0] + "! 👋");
      renderProfile(data);
      loadAllUsers();
      showPage("page-profile");
    } else {
      toast(data.error || "Login failed", "error");
    }
  } catch (e) {
    setLoading(false);
    toast("Cannot connect to server. Make sure app.py is running on port 5000.", "error");
  }
}

/* ═══════════════════════════════════════
   AUTO LOGIN ON REFRESH
═══════════════════════════════════════ */
async function tryAutoLogin() {
  const email = localStorage.getItem("userEmail");
  if (!email) return;
  try {
    const res = await fetch(`${API}/user/${email}`);
    if (res.ok) {
      const user = await res.json();
      if (!user.error) {
        window.currentUser = user;
        renderProfile(user);
        loadAllUsers();
        showPage("page-profile");
      }
    }
  } catch (e) { /* backend not running — stay on landing */ }
}

/* ═══════════════════════════════════════
   LOGOUT
═══════════════════════════════════════ */
function logout() {
  window.currentUser = null;
  localStorage.removeItem("userEmail");
  if (window.chatPollTimer) clearInterval(window.chatPollTimer);
  showPage("page-landing");
  toast("Logged out successfully");
}
