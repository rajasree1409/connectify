"use strict";

window.chatPollTimer  = null;
window.activeChatEmail = "";
window.allChatUsers   = [];

/* ═══════════════════════════════════════
   POPULATE CHAT USER LIST
═══════════════════════════════════════ */
function populateChatList() {
  if (!window.currentUser) return;
  const myEmail = window.currentUser.email.toLowerCase();
  window.allChatUsers = window.allUsers.filter(u => u.email.toLowerCase() !== myEmail);
  renderChatUserList(window.allChatUsers);

  const cnav = document.getElementById("chat-nav-av");
  if (cnav) cnav.innerHTML = window.currentUser.avatarSrc
    ? `<img src="${window.currentUser.avatarSrc}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
    : initials(window.currentUser.name);
}

function renderChatUserList(users) {
  const ul = document.getElementById("chat-user-list");
  if (!ul) return;
  ul.innerHTML = users.length
    ? users.map(u => `
        <div class="chat-user-item" id="cui-${u.email.replace(/[@.]/g,'_')}"
             onclick="openChatWith('${u.email}','${u.name.replace("'","\\'")}')">
          <div class="cu-avatar">${initials(u.name)}</div>
          <div>
            <div class="cu-name">${u.name}</div>
            <div class="cu-preview">${u.type === "student" ? (u.college || "Student") : (u.company || "Employee")}</div>
          </div>
        </div>
      `).join("")
    : `<p style="padding:16px;color:var(--text3);font-size:13px">No other users yet. Register another account to chat!</p>`;
}

function filterChatUsers(q) {
  const filtered = window.allChatUsers.filter(u =>
    u.name.toLowerCase().includes(q.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(q.toLowerCase())
  );
  renderChatUserList(filtered);
}

/* ═══════════════════════════════════════
   OPEN CHAT WITH A USER
═══════════════════════════════════════ */
async function openChatWith(email, name) {
  window.activeChatEmail = email;

  // Highlight active user
  document.querySelectorAll(".chat-user-item").forEach(i => i.classList.remove("active"));
  const safeId = "cui-" + email.replace(/[@.]/g, "_");
  const item = document.getElementById(safeId);
  if (item) item.classList.add("active");

  // Show chat window elements
  document.getElementById("chat-empty").classList.add("hidden");
  document.getElementById("chat-win-header").classList.remove("hidden");
  document.getElementById("chat-msgs").classList.remove("hidden");
  document.getElementById("chat-input-row").classList.remove("hidden");

  document.getElementById("cw-av").textContent = initials(name);
  document.getElementById("cw-name").textContent = name;

  await loadMessages();

  // Poll for new messages every 3 seconds
  clearInterval(window.chatPollTimer);
  window.chatPollTimer = setInterval(loadMessages, 3000);
}

/* ═══════════════════════════════════════
   LOAD MESSAGES
═══════════════════════════════════════ */
async function loadMessages() {
  if (!window.currentUser || !window.activeChatEmail) return;
  try {
    const res  = await fetch(`${API}/chat/${encodeURIComponent(window.currentUser.email)}/${encodeURIComponent(window.activeChatEmail)}`);
    const msgs = await res.json();
    // ✅ ADD THIS BLOCK HERE
    if (msgs.length > 0 && msgs[msgs.length - 1].from !== window.currentUser.email) {
    toast("New message 💬");
    if (!window.lastMsgTime) window.lastMsgTime = "";

      const last = msgs[msgs.length - 1];

    if (last && last.timestamp !== window.lastMsgTime && last.from !== window.currentUser.email) {
      toast("New message 💬");
      window.lastMsgTime = last.timestamp;
}
}
    const container = document.getElementById("chat-msgs");
    if (!container) return;

    const wasAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 50;

    container.innerHTML = msgs.map(m => `
      <div class="msg ${m.from.toLowerCase() === window.currentUser.email.toLowerCase() ? "sent" : "recv"}"
     style="padding:10px;border-radius:10px;margin:5px;">
        ${escapeHtml(m.message)}
        <div class="msg-time">${new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
      </div>
    `).join("") || `<div style="text-align:center;color:var(--text3);font-size:13px;margin-top:40px">No messages yet. Say hello! 👋</div>`;

    if (wasAtBottom) container.scrollTop = container.scrollHeight;
  } catch (e) { /* ignore poll errors */ }
}

/* ═══════════════════════════════════════
   SEND MESSAGE (chat page)
═══════════════════════════════════════ */
async function sendMessage() {
  const inp  = document.getElementById("chat-input");
  const text = inp.value.trim();
  if (!text || !window.currentUser || !window.activeChatEmail) return;
  inp.value = "";
  try {
    await fetch(`${API}/chat/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from:    window.currentUser.email,
        to:      window.activeChatEmail,
        message: text
      })
    });
    await loadMessages();
  } catch (e) {
    toast("Failed to send message", "error");
  }
}

/* ═══════════════════════════════════════
   QUICK CHAT MODAL (from profile page)
═══════════════════════════════════════ */
async function openQuickChat(email, name) {
  if (!window.currentUser) return;
  if (!name) {
    const u = window.allUsers.find(x => x.email === email);
    name = u ? u.name : email;
  }
  document.getElementById("chat-modal-name").textContent = name;
  document.getElementById("chat-modal-av").textContent   = initials(name);
  document.getElementById("chat-modal-msgs").innerHTML   = "";
  window._quickChatTarget = email;
  openModal("modal-chat");

  try {
    const res  = await fetch(`${API}/chat/${encodeURIComponent(window.currentUser.email)}/${encodeURIComponent(email)}`);
    const msgs = await res.json();
    const container = document.getElementById("chat-modal-msgs");
    container.innerHTML = msgs.map(m => `
      <div class="msg ${m.from.toLowerCase() === window.currentUser.email.toLowerCase() ? "sent" : "recv"}"
        style="padding:10px;border-radius:10px;margin:5px;">
        ${escapeHtml(m.message)}
        <div class="msg-time">${new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
      </div>
    `).join("") || `<div style="text-align:center;color:var(--text3);font-size:13px;margin-top:20px">No messages yet 👋</div>`;
    container.scrollTop = container.scrollHeight;
  } catch (e) { /* ignore */ }
}

async function sendModalMsg() {
  const inp  = document.getElementById("chat-modal-input");
  const text = inp.value.trim();
  const to   = window._quickChatTarget;
  if (!text || !window.currentUser || !to) return;
  inp.value = "";
  try {
    await fetch(`${API}/chat/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: window.currentUser.email, to, message: text })
    });
    const res  = await fetch(`${API}/chat/${encodeURIComponent(window.currentUser.email)}/${encodeURIComponent(to)}`);
    const msgs = await res.json();
    const container = document.getElementById("chat-modal-msgs");
    container.innerHTML = msgs.map(m => `
      <div class="msg ${m.from.toLowerCase() === window.currentUser.email.toLowerCase() ? "sent" : "recv"}"
     style="padding:10px;border-radius:10px;margin:5px;">
        ${escapeHtml(m.message)}
        <div class="msg-time">${new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
      </div>
    `).join("");
    container.scrollTop = container.scrollHeight;
  } catch (e) {
    toast("Failed to send", "error");
  }
}

/* ═══════════════════════════════════════
   HELPER
═══════════════════════════════════════ */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;");
}
