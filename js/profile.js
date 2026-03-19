"use strict";

/* ═══════════════════════════════════════
   RENDER PROFILE
═══════════════════════════════════════ */
function renderProfile(u) {
  if (!u) return;
  const ini = initials(u.name);

  // Nav bar
  document.getElementById("nav-name").textContent = u.name.split(" ")[0];
  const navAv = document.getElementById("nav-avatar");
  navAv.innerHTML = u.avatarSrc ? `<img src="${u.avatarSrc}">` : ini;

  // Sidebar identity card
  document.getElementById("id-cover").className = "id-cover" + (u.type === "employee" ? " employee" : "");
  const idAv = document.getElementById("id-avatar");
  idAv.innerHTML = u.avatarSrc ? `<img src="${u.avatarSrc}">` : `<span>${ini}</span>`;
  set("id-name", u.name);
  set("id-sub", u.type === "student"
    ? [u.dept, u.college].filter(Boolean).join(" · ")
    : [u.role, u.company].filter(Boolean).join(" · "));

  const badge = document.getElementById("id-badge");
  badge.className = u.type === "employee" ? "badge badge-employee" : "badge badge-student";
  badge.innerHTML = u.type === "employee"
    ? `<i class="fas fa-briefcase"></i> Employee`
    : `<i class="fas fa-graduation-cap"></i> Student`;

  // Sidebar skill chips
  document.getElementById("id-skills").innerHTML =
    (u.skills || []).slice(0, 4).map(s => `<div class="sk-chip">${s}</div>`).join("");

  // Stats (use real values if available, else demo)
  set("stat-conn",    u.connections  || Math.floor(Math.random() * 150 + 20));
  set("stat-views",   u.profileViews || Math.floor(Math.random() * 80 + 10));
  set("stat-applied", u.applied      || Math.floor(Math.random() * 15));
  set("act-views",    Math.floor(Math.random() * 50 + 5));

  // About info
  set("info-id",      u.id);
  set("info-age",     u.age);
  set("info-gender",  u.gender);
  set("info-email",   u.email);
  set("info-college", u.type === "student" ? u.college : u.company);
  set("info-cgpa",    u.type === "student" ? u.cgpa : (u.exp ? u.exp + " yrs exp" : ""));

  if (u.about) document.getElementById("prof-about").textContent = u.about;

  // Skills display
  const skillsEl = document.getElementById("prof-skills");
  skillsEl.innerHTML = (u.skills || []).length
    ? (u.skills).map(s => `<div class="sk-chip">${s}</div>`).join("")
    : `<span style="color:var(--text3)">No skills added yet — click Edit to add some</span>`;

  // Projects
  if (u.type === "student" && u.project) {
    set("proj-title", u.project.title || "My Project");
    set("proj-desc",  u.project.desc  || "");
    const lnk = document.getElementById("proj-link");
    if (lnk && u.project.link) { lnk.textContent = u.project.link; lnk.href = u.project.link; }
  } else if (u.type === "employee") {
    const projSec = document.getElementById("proj-section");
    let html = '<div class="exp-list">';
    if (u.collegeProject?.title) html += `
      <div class="exp-item">
        <div class="exp-icon"><i class="fas fa-university"></i></div>
        <div class="exp-content">
          <h4>${u.collegeProject.title}</h4>
          <p style="color:var(--text2);font-size:13px">${u.collegeProject.desc || ""}</p>
          <div class="exp-date">College Project</div>
        </div>
      </div>`;
    if (u.workProject?.title) html += `
      <div class="exp-item">
        <div class="exp-icon"><i class="fas fa-building"></i></div>
        <div class="exp-content">
          <h4>${u.workProject.title}</h4>
          <p style="color:var(--text2);font-size:13px">${u.workProject.desc || ""}</p>
          <div class="exp-date">Work Project</div>
        </div>
      </div>`;
    html += '</div>';
    if (projSec) projSec.innerHTML = html;
  }

  // Certifications
  if (u.cert?.name) {
    set("cert-name", u.cert.name);
    set("cert-org",  u.cert.org);
  }

  // Internships
  if (u.internship?.company) {
    set("intern-co",   u.internship.company);
    set("intern-role", u.internship.role);
    set("intern-dur",  u.internship.duration);
    const ic = document.getElementById("internship-card");
    if (ic) ic.classList.remove("hidden");
  } else {
    const ic = document.getElementById("internship-card");
    if (ic && u.type === "employee") ic.classList.add("hidden");
  }

  // Events
  if (u.event?.name) {
    set("event-name", u.event.name);
    set("event-role", u.event.role);
    set("event-year", u.event.year);
    const ec = document.getElementById("events-card");
    if (ec) ec.classList.remove("hidden");
  } else {
    const ec = document.getElementById("events-card");
    if (ec && u.type === "employee") ec.classList.add("hidden");
  }

  // Opportunities vs Talent Pipeline
  if (u.type === "student") {
    document.getElementById("opp-card").classList.remove("hidden");
    document.getElementById("talent-card").classList.add("hidden");
    renderOpportunities(u.skills || []);
  } else {
    document.getElementById("opp-card").classList.add("hidden");
    document.getElementById("talent-card").classList.remove("hidden");
    renderTalentPipeline();
  }

  // AI match bars
  renderMatchBars(u.skills || []);

  // Full profile tab
  renderFullProfile(u);
}

/* ═══════════════════════════════════════
   OPPORTUNITIES (AI scored)
═══════════════════════════════════════ */
async function renderOpportunities(userSkills) {
  const jobs = await fetch(`${API}/jobs`).then(r => r.json());

  const low = (userSkills || []).map(s => s.toLowerCase());

  const scored = jobs.map(j => {
    const matched = j.skills.filter(s => low.includes(s.toLowerCase()));
    return { ...j, score: matched.length };
  }).sort((a,b)=>b.score-a.score);

  const el = document.getElementById("opp-list");
  if (!el) return;

  el.innerHTML = scored.map(j => `
    <div class="opp-card">
      <h4>${j.title}</h4>
      <p>${j.company}</p>
      <a href="${j.link}" target="_blank" onclick="toast('Redirecting to apply page 🚀')">
        <button onclick="applyJob('${j.id}'); window.open('${j.link}','_blank')">Apply</button>
      </a>
    </div>
  `).join("");
}

/* ═══════════════════════════════════════
   TALENT PIPELINE (employees)
═══════════════════════════════════════ */
function renderTalentPipeline() {
  const candidates = [
    { name: "Rahul Kumar",  dept: "B.Tech CSE", college: "NIT Warangal",  skills: ["React","Python","ML"],        match: 95 },
    { name: "Priya Sharma", dept: "M.Tech AI",  college: "IIT Hyderabad", skills: ["ML","TensorFlow"],            match: 88 },
    { name: "Arjun Reddy",  dept: "B.Tech IT",  college: "BITS Pilani",   skills: ["Java","Spring Boot"],         match: 76 },
  ];
  const el = document.getElementById("talent-list");
  if (!el) return;
  el.innerHTML = `<div class="opp-list">${candidates.map(c => `
    <div class="opp-card">
      <div class="opp-info">
        <h4>${c.name} — ${c.dept}</h4>
        <p><i class="fas fa-university"></i> ${c.college}</p>
        <div class="opp-tags">
          <span class="badge badge-student">Student</span>
          <span class="opp-tag opp-full">${c.match}% Match</span>
          ${c.skills.map(s => `<span class="opp-tag opp-tech">${s}</span>`).join("")}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button class="btn btn-primary btn-sm" onclick="toast('Request sent to ${c.name}!')">Connect</button>
        <button class="btn btn-ghost btn-sm" onclick="openQuickChat('${c.name.replace("'","\\'")}')"><i class="fas fa-comment"></i></button>
      </div>
    </div>
  `).join("")}</div>`;
}

/* ═══════════════════════════════════════
   MATCH BARS WIDGET
═══════════════════════════════════════ */
function renderMatchBars(skills) {
  const roles = [
    { name: "Full Stack Dev", req: ["react","javascript","node.js"] },
    { name: "ML Engineer",    req: ["python","machine learning","deep learning"] },
    { name: "Data Scientist", req: ["python","sql","statistics"] },
  ];
  const low = (skills || []).map(s => s.toLowerCase());
  const el = document.getElementById("match-bars");
  if (!el) return;
  el.innerHTML = roles.map(r => {
    const pct = r.req.length
      ? Math.round((r.req.filter(x => low.includes(x)).length / r.req.length) * 100)
      : 0;
    return `<div class="mw-bar">
      <div class="mw-bar-label"><span>${r.name}</span><span>${pct}%</span></div>
      <div class="mw-bar-track"><div class="mw-bar-fill" style="width:${pct}%"></div></div>
    </div>`;
  }).join("");
}

/* ═══════════════════════════════════════
   FULL PROFILE TAB
═══════════════════════════════════════ */
function renderFullProfile(u) {
  const el = document.getElementById("full-profile-view");
  if (!el) return;
  const ini = initials(u.name);
  el.innerHTML = `
    <div style="display:flex;align-items:center;gap:20px;margin-bottom:24px;flex-wrap:wrap">
      <div style="width:80px;height:80px;border-radius:50%;background:var(--grad1);display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;color:#fff;overflow:hidden;flex-shrink:0">
        ${u.avatarSrc ? `<img src="${u.avatarSrc}" style="width:100%;height:100%;object-fit:cover">` : ini}
      </div>
      <div>
        <div style="font-family:var(--font-head);font-size:22px;font-weight:800">${u.name}</div>
        <div style="color:var(--text2);font-size:14px">${u.email}</div>
        <div style="margin-top:6px">
          <span class="badge ${u.type === "employee" ? "badge-employee" : "badge-student"}">${u.type}</span>
        </div>
      </div>
    </div>
    <div class="info-list">
      ${u.type === "student" ? `
        <div class="info-item"><div class="info-icon ii-cyan"><i class="fas fa-university"></i></div><div class="info-content"><label>College</label><span>${u.college || "—"}</span></div></div>
        <div class="info-item"><div class="info-icon ii-blue"><i class="fas fa-code-branch"></i></div><div class="info-content"><label>Department</label><span>${u.dept || "—"}</span></div></div>
        <div class="info-item"><div class="info-icon ii-purple"><i class="fas fa-calendar"></i></div><div class="info-content"><label>Year</label><span>${u.year || "—"}</span></div></div>
        <div class="info-item"><div class="info-icon ii-pink"><i class="fas fa-star"></i></div><div class="info-content"><label>CGPA</label><span>${u.cgpa || "—"}</span></div></div>
      ` : `
        <div class="info-item"><div class="info-icon ii-gold"><i class="fas fa-building"></i></div><div class="info-content"><label>Company</label><span>${u.company || "—"}</span></div></div>
        <div class="info-item"><div class="info-icon ii-blue"><i class="fas fa-user-tie"></i></div><div class="info-content"><label>Role</label><span>${u.role || "—"}</span></div></div>
        <div class="info-item"><div class="info-icon ii-cyan"><i class="fas fa-industry"></i></div><div class="info-content"><label>Industry</label><span>${u.industry || "—"}</span></div></div>
        <div class="info-item"><div class="info-icon ii-green"><i class="fas fa-clock"></i></div><div class="info-content"><label>Experience</label><span>${u.exp ? u.exp + " yrs" : "—"}</span></div></div>
      `}
    </div>
    <div style="margin-top:20px">
      <div style="font-family:var(--font-head);font-weight:700;margin-bottom:10px">Skills</div>
      <div class="skills-display">
        ${(u.skills || []).map(s => `<div class="sk-chip">${s}</div>`).join("") || `<span style="color:var(--text3)">None added</span>`}
      </div>
    </div>`;
}

/* ═══════════════════════════════════════
   SIDEBAR TABS
═══════════════════════════════════════ */
function setSidTab(el, tabId) {
  document.querySelectorAll(".sid-item").forEach(i => i.classList.remove("active"));
  el.classList.add("active");
  document.querySelectorAll("#prof-main > div[id^='tab-']").forEach(t => t.classList.add("hidden"));
  const tab = document.getElementById(tabId);
  if (tab) tab.classList.remove("hidden");
  if (tabId === "tab-network") renderAllUsers();
}

/* ═══════════════════════════════════════
   SKILLS EDIT MODAL
═══════════════════════════════════════ */
function openSkillsModal() {
  if (!window.currentUser) return;
  const wrap = document.getElementById("se-tags");
  wrap.innerHTML = (window.currentUser.skills || []).map(s =>
    `<div class="se-tag" data-val="${s}">
       ${s} <span class="se-rm" onclick="this.closest('.se-tag').remove()"><i class="fas fa-times"></i></span>
     </div>`
  ).join("");
  openModal("modal-skills");
}

function addSkillEdit() {
  const inp  = document.getElementById("se-input");
  const wrap = document.getElementById("se-tags");
  const val  = inp.value.trim();
  if (!val) return;
  const exists = Array.from(wrap.querySelectorAll(".se-tag"))
    .some(t => t.dataset.val === val.toLowerCase());
  if (exists) { toast("Already added", "error"); inp.value = ""; return; }
  const div = document.createElement("div");
  div.className = "se-tag";
  div.dataset.val = val.toLowerCase();
  div.innerHTML = `${val} <span class="se-rm" onclick="this.closest('.se-tag').remove()"><i class="fas fa-times"></i></span>`;
  wrap.appendChild(div);
  inp.value = ""; inp.focus();
}

async function saveSkills() {
  const tags  = Array.from(document.querySelectorAll("#se-tags .se-tag"))
    .map(t => t.childNodes[0].textContent.trim());
  const email = localStorage.getItem("userEmail");
  try {
    const res = await fetch(`${API}/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, skills: tags })
    });
    const data = await res.json();
    if (res.ok) {
      window.currentUser.skills = tags;
      document.getElementById("prof-skills").innerHTML =
        tags.map(s => `<div class="sk-chip">${s}</div>`).join("") ||
        `<span style="color:var(--text3)">No skills</span>`;
      document.getElementById("id-skills").innerHTML =
        tags.slice(0, 4).map(s => `<div class="sk-chip">${s}</div>`).join("");
      renderMatchBars(tags);
      renderOpportunities(tags);
      closeModal("modal-skills");
      toast("Skills updated! ✨");
    } else {
      toast(data.error || "Update failed", "error");
    }
  } catch (e) {
    toast("Server error", "error");
  }
}

/* ═══════════════════════════════════════
   EDIT ABOUT
═══════════════════════════════════════ */
function editAbout() {
  const current = document.getElementById("prof-about").textContent;
  const val = prompt("Edit your about text:", current);
  if (!val) return;
  document.getElementById("prof-about").textContent = val;
  const email = localStorage.getItem("userEmail");
  fetch(`${API}/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, about: val })
  });
  toast("About updated!");
}

/* ═══════════════════════════════════════
   EDIT PROJECT
═══════════════════════════════════════ */
function editProject() {
  const titleEl = document.getElementById("proj-title");
  const descEl  = document.getElementById("proj-desc");
  const linkEl  = document.getElementById("proj-link");
  const title = prompt("Project title:",       titleEl?.textContent || "");
  if (!title) return;
  const desc  = prompt("Project description:", descEl?.textContent  || "");
  const link  = prompt("GitHub/Demo link:",    linkEl?.textContent  || "");
  if (titleEl) titleEl.textContent = title;
  if (descEl)  descEl.textContent  = desc || "";
  if (linkEl)  { linkEl.textContent = link || ""; linkEl.href = link || ""; }
  const email = localStorage.getItem("userEmail");
  fetch(`${API}/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, project: { title, desc, link } })
  });
  toast("Project updated!");
}

/* ═══════════════════════════════════════
   LOAD ALL USERS
═══════════════════════════════════════ */
async function loadAllUsers() {
  try {
    const res = await fetch(`${API}/users`);
    window.allUsers = await res.json();
    renderConnections();
    if (typeof populateChatList === "function") populateChatList();
  } catch (e) { /* ignore */ }
}

function renderConnections() {
  if (!window.currentUser) return;
  const myEmail = window.currentUser.email.toLowerCase();
  const others  = window.allUsers.filter(u => u.email.toLowerCase() !== myEmail).slice(0, 5);
  const el = document.getElementById("right-connections");
  if (!el) return;
  el.innerHTML = others.length
    ? others.map(u => `
      <div class="conn-item">
        <div class="conn-left">
          <div class="conn-av">${initials(u.name)}</div>
          <div>
            <div class="conn-name">${u.name}</div>
            <div class="conn-meta">${u.type === "student" ? (u.college || "Student") : (u.company || "Employee")}</div>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="openQuickChat('${u.email}','${u.name.replace("'","\\'")}')">
          <i class="fas fa-comment"></i>
        </button>
      </div>
    `).join("")
    : `<p style="color:var(--text3);font-size:13px">No other users yet</p>`;
}

function renderAllUsers() {
  if (!window.currentUser) return;
  const myEmail = window.currentUser.email.toLowerCase();
  const others  = window.allUsers.filter(u => u.email.toLowerCase() !== myEmail);
  const el = document.getElementById("all-users-list");
  if (!el) return;
  el.innerHTML = others.length
    ? `<div class="opp-list">${others.map(u => `
        <div class="opp-card">
          <div class="opp-info">
            <h4>${u.name}</h4>
            <p>${u.type === "student" ? [u.college, u.dept].filter(Boolean).join(" · ") : u.company || ""}</p>
            <div class="opp-tags">
              <span class="badge ${u.type === "employee" ? "badge-employee" : "badge-student"}">${u.type}</span>
              ${(u.skills || []).slice(0, 3).map(s => `<span class="opp-tag opp-tech">${s}</span>`).join("")}
            </div>
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-primary btn-sm" onclick="sendConnectRequest('${u.email}','${u.name.replace("'","\\'")}')">Connect</button>
            <button class="btn btn-ghost btn-sm" onclick="openQuickChat('${u.email}','${u.name.replace("'","\\'")}')"><i class="fas fa-comment"></i></button>
          </div>
        </div>
      `).join("")}</div>`
    : `<p style="color:var(--text3)">No other users registered yet.</p>`;
}

/* ═══════════════════════════════════════
   CONNECT REQUEST
═══════════════════════════════════════ */
let _connTargetEmail = "";
function sendConnectRequest(email, name) {
  _connTargetEmail = email;
  document.getElementById("conn-target-name").textContent = name;
  document.getElementById("conn-note").value = "";
  openModal("modal-connect");
}
function confirmConnect() {
  toast("Connection request sent! 🤝");
  closeModal("modal-connect");
}

/* ═══════════════════════════════════════
   SEARCH
═══════════════════════════════════════ */
function handleSearch(q) {
  if (!q.trim()) return;
  const results = window.allUsers.filter(u =>
    u.name?.toLowerCase().includes(q.toLowerCase()) ||
    (u.skills || []).some(s => s.toLowerCase().includes(q.toLowerCase())) ||
    u.email?.toLowerCase().includes(q.toLowerCase())
  );
  if (results.length === 0) {
    toast(`No results for "${q}"`, "error");
  } else {
    toast(`Found ${results.length} user(s)`);
    const netBtn = document.querySelector('.sid-item[onclick*="tab-network"]');
    if (netBtn) setSidTab(netBtn, "tab-network");
  }
}

/* ═══════════════════════════════════════
   SETTINGS
═══════════════════════════════════════ */
async function changePassword() {
  const oldPw = document.getElementById("set-old-pw").value;
  const newPw = document.getElementById("set-new-pw").value;
  const email = localStorage.getItem("userEmail");
  if (!oldPw || !newPw) { toast("Fill both fields", "error"); return; }
  if (newPw.length < 6)  { toast("New password min 6 chars", "error"); return; }
  try {
    const res  = await fetch(`${API}/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, old_password: oldPw, new_password: newPw })
    });
    const data = await res.json();
    if (res.ok) {
      toast("Password changed! 🔒");
      document.getElementById("set-old-pw").value = "";
      document.getElementById("set-new-pw").value = "";
    } else {
      toast(data.error || "Failed", "error");
    }
  } catch (e) { toast("Server error", "error"); }
}

async function deleteAccount() {
  const pw    = document.getElementById("del-pw").value;
  const email = localStorage.getItem("userEmail");
  if (!pw) { toast("Enter your password", "error"); return; }
  if (!confirm("Are you SURE? This cannot be undone.")) return;
  try {
    const res  = await fetch(`${API}/delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pw })
    });
    const data = await res.json();
    if (res.ok) { toast("Account deleted. Goodbye!"); logout(); }
    else toast(data.error || "Failed", "error");
  } catch (e) { toast("Server error", "error"); }
}
