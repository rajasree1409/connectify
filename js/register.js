"use strict";

/* ═══════════════════════════════════════
   STUDENT REGISTRATION
═══════════════════════════════════════ */
async function handleStudentRegister() {
  const name  = document.getElementById("s-name").value.trim();
  const email = document.getElementById("s-email").value.trim();
  const pw    = document.getElementById("s-password").value;

  if (!name)             { toast("Full name is required", "error"); return; }
  if (!email)            { toast("Email is required", "error"); return; }
  if (!pw || pw.length < 6) { toast("Password must be at least 6 characters", "error"); return; }

  const avatarImg = document.getElementById("s-av-prev")?.querySelector("img");

  const userData = {
    type:     "student",
    name, email, password: pw,
    id:       document.getElementById("s-id").value.trim()      || "STU001",
    age:      document.getElementById("s-age").value            || "",
    gender:   document.getElementById("s-gender").value         || "",
    college:  document.getElementById("s-college").value.trim() || "",
    dept:     document.getElementById("s-dept").value.trim()    || "",
    year:     document.getElementById("s-year").value           || "",
    gradYear: document.getElementById("s-grad").value           || "",
    cgpa:     document.getElementById("s-cgpa").value.trim()    || "",
    skills:   getTags("s-tags"),
    avatarSrc: avatarImg ? avatarImg.src : null,
    project: {
      title: document.getElementById("s-proj-title").value.trim(),
      desc:  document.getElementById("s-proj-desc").value.trim(),
      link:  document.getElementById("s-proj-link").value.trim(),
    },
    cert: {
      name: document.getElementById("s-cert-name").value.trim(),
      org:  document.getElementById("s-cert-org").value.trim(),
    },
    internship: {
      company:  document.getElementById("s-intern-co").value.trim(),
      role:     document.getElementById("s-intern-role").value.trim(),
      duration: document.getElementById("s-intern-dur").value.trim(),
    },
    event: {
      name: document.getElementById("s-event-name").value.trim(),
      role: document.getElementById("s-event-role").value.trim(),
      year: document.getElementById("s-event-year").value,
    },
  };

  setLoading(true, "Creating your student profile…");
  try {
    const res  = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      localStorage.setItem("userEmail", email);
      toast("🎉 Account created! Redirecting to login…");
      setTimeout(() => showPage("page-login"), 1200);
    } else {
      toast(data.error || "Registration failed", "error");
    }
  } catch (e) {
    setLoading(false);
    toast("Cannot connect to server. Is app.py running on port 5000?", "error");
  }
}

/* ═══════════════════════════════════════
   EMPLOYEE REGISTRATION
═══════════════════════════════════════ */
async function handleEmployeeRegister() {
  const name    = document.getElementById("e-name").value.trim();
  const email   = document.getElementById("e-email").value.trim();
  const pw      = document.getElementById("e-password").value;
  const company = document.getElementById("e-company").value.trim();

  if (!name)             { toast("Full name is required", "error"); return; }
  if (!email)            { toast("Email is required", "error"); return; }
  if (!pw || pw.length < 6) { toast("Password must be at least 6 characters", "error"); return; }
  if (!company)          { toast("Company name is required", "error"); return; }

  const avatarImg = document.getElementById("e-av-prev")?.querySelector("img");

  const userData = {
    type:     "employee",
    name, email, password: pw, company,
    id:       document.getElementById("e-id").value.trim()      || "EMP001",
    age:      document.getElementById("e-age").value            || "",
    gender:   document.getElementById("e-gender").value         || "",
    role:     document.getElementById("e-role").value.trim()    || "",
    industry: document.getElementById("e-industry").value       || "",
    exp:      document.getElementById("e-exp").value            || "",
    skills:   getTags("e-tags"),
    avatarSrc: avatarImg ? avatarImg.src : null,
    collegeProject: {
      title: document.getElementById("e-cpj-title").value.trim(),
      desc:  document.getElementById("e-cpj-desc").value.trim(),
    },
    workProject: {
      title: document.getElementById("e-wpj-title").value.trim(),
      desc:  document.getElementById("e-wpj-desc").value.trim(),
    },
  };

  setLoading(true, "Creating your employee profile…");
  try {
    const res  = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      localStorage.setItem("userEmail", email);
      toast("🎉 Account created! Redirecting to login…");
      setTimeout(() => showPage("page-login"), 1200);
    } else {
      toast(data.error || "Registration failed", "error");
    }
  } catch (e) {
    setLoading(false);
    toast("Cannot connect to server. Is app.py running on port 5000?", "error");
  }
}

/* ═══════════════════════════════════════
   ACCOUNT ACTIVATION
═══════════════════════════════════════ */
async function activateNow() {
  if (!window.activationToken) {
    toast("No activation token found", "error"); return;
  }
  setLoading(true, "Activating your account…");
  try {
    const res  = await fetch(`${API}/activate/${window.activationToken}`);
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      const email = localStorage.getItem("pendingEmail");
      if (email) localStorage.setItem("userEmail", email);
      toast("🎉 Account activated! You can now log in.");
      setTimeout(() => showPage("page-login"), 1500);
    } else {
      toast(data.error || "Activation failed", "error");
    }
  } catch (e) {
    setLoading(false);
    toast("Server error during activation", "error");
  }
}
