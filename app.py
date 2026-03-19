"""
Connectify — Complete Flask Backend
Handles: register, login, profile, update skills, chat, email activation
Run: pip install flask flask-cors && python app.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json, os, uuid, hashlib, datetime

app = Flask(__name__)
CORS(app, supports_credentials=True)

USERS_FILE   = "users.json"
JOBS_FILE = "jobs.json"
APPLICATIONS_FILE = "applications.json"
CHATS_FILE   = "chats.json"
TOKENS_FILE  = "activation_tokens.json"
NOTIFICATIONS_FILE = "notifications.json"


# ═══════════════════════════════════════════
#  FILE HELPERS
# ═══════════════════════════════════════════

def load_json(path, default):
    if not os.path.exists(path):
        return default
    with open(path, "r") as f:
        try:
            return json.load(f)
        except:
            return default

def save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2)

def hash_pw(pw):
    return hashlib.sha256(pw.encode()).hexdigest()


# ═══════════════════════════════════════════
#  ROOT
# ═══════════════════════════════════════════

@app.route("/")
def home():
    return jsonify({"status": "Connectify backend running 🚀"})


# ═══════════════════════════════════════════
#  REGISTER
# ═══════════════════════════════════════════

@app.route("/register", methods=["POST"])
def register():
    try:
        data = request.json
        data["email"] = data.get("email", "").strip().lower()
        if not data:
            return jsonify({"error": "No data received"}), 400

        users = load_json(USERS_FILE, [])

        # Check duplicate email
        if any(u["email"] == data.get("email") for u in users):
            return jsonify({"error": "Email already registered"}), 409

        # Hash password
        raw_pw = data.get("password", "")
        if not raw_pw or len(raw_pw) < 6:
            return jsonify({"error": "Password must be at least 6 characters"}), 400

        data["password"]  = hash_pw(raw_pw)
        data["uid"]       = str(uuid.uuid4())
        data["activated"] = True           # auto-activate (no email needed)
        data["createdAt"] = datetime.datetime.utcnow().isoformat()

        users.append(data)
        save_json(USERS_FILE, users)

        return jsonify({
            "message": "Registered successfully! You can now log in.",
            "email": data["email"],
            "name":  data["name"]
        }), 201

    except Exception as e:
        print("REGISTER ERROR:", e)
        return jsonify({"error": "Server error during registration"}), 500


# ═══════════════════════════════════════════
#  ACCOUNT ACTIVATION
# ═══════════════════════════════════════════

@app.route("/fix-accounts", methods=["GET"])
def fix_accounts():
    """Activate all existing accounts that are stuck as unactivated."""
    users = load_json(USERS_FILE, [])
    fixed = 0
    for u in users:
        if not u.get("activated", True):
            u["activated"] = True
            fixed += 1
    save_json(USERS_FILE, users)
    return jsonify({"message": f"Fixed {fixed} account(s). All accounts now activated."}), 200


    if not email:
        return jsonify({"error": "Invalid or expired activation token"}), 400

    users = load_json(USERS_FILE, [])
    for u in users:
        if u["email"] == email:
            u["activated"] = True
            break
    save_json(USERS_FILE, users)

    # Remove used token
    del tokens[token]
    save_json(TOKENS_FILE, tokens)

    return jsonify({"message": "Account activated! You can now log in.", "email": email})


# ═══════════════════════════════════════════
#  LOGIN
# ═══════════════════════════════════════════

@app.route("/login", methods=["POST"])
def login():
    try:
        data  = request.json
        email = data.get("email", "").strip().lower()
        pw    = data.get("password", "")

        users = load_json(USERS_FILE, [])

        for u in users:
            if u["email"].lower() == email and u.get("password") == hash_pw(pw):
                if not u.get("activated", True):   # default True so old accounts still work
                    # auto-fix stuck accounts
                    u["activated"] = True
                    save_json(USERS_FILE, users)

                # Return user without password
                safe = {k: v for k, v in u.items() if k != "password"}
                return jsonify(safe), 200

        return jsonify({"error": "Invalid email or password"}), 401

    except Exception as e:
        print("LOGIN ERROR:", e)
        return jsonify({"error": "Server error"}), 500


# ═══════════════════════════════════════════
#  GET USER PROFILE
# ═══════════════════════════════════════════

@app.route("/user/<email>", methods=["GET"])
def get_user(email):
    users = load_json(USERS_FILE, [])
    for u in users:
        if u["email"].lower() == email.lower():
            safe = {k: v for k, v in u.items() if k != "password"}
            return jsonify(safe), 200
    return jsonify({"error": "User not found"}), 404


# ═══════════════════════════════════════════
#  UPDATE PROFILE FIELDS (skills, about, etc.)
# ═══════════════════════════════════════════

@app.route("/update", methods=["POST"])
def update():
    try:
        data  = request.json
        email = data.get("email", "").strip().lower()

        users = load_json(USERS_FILE, [])
        found = False

        ALLOWED = {"skills", "about", "cgpa", "college", "dept", "year",
                   "role", "company", "exp", "project", "cert", "internship", "event",
                   "collegeProject", "workProject", "avatarSrc"}

        for u in users:
            if u["email"].lower() == email:
                for key, val in data.items():
                    if key in ALLOWED:
                        u[key] = val
                found = True
                break

        if not found:
            return jsonify({"error": "User not found"}), 404

        save_json(USERS_FILE, users)
        return jsonify({"message": "Profile updated successfully"}), 200

    except Exception as e:
        print("UPDATE ERROR:", e)
        return jsonify({"error": "Server error"}), 500

# ═══════════════════════════════════════════
#  POST JOB (EMPLOYEE)
# ═══════════════════════════════════════════

@app.route("/post-job", methods=["POST"])
def post_job():
    data = request.json

    jobs = load_json(JOBS_FILE, [])

    job = {
    "id": str(uuid.uuid4()),
    "title": data.get("title"),
    "company": data.get("company"),
    "skills": data.get("skills", []),
    "link": data.get("link"),   # ✅ ADD THIS
    "posted_by": data.get("email")
}

    jobs.append(job)
    save_json(JOBS_FILE, jobs)

    return jsonify({"message": "Job posted successfully"}), 200

# ═══════════════════════════════════════════
#  GET JOBS
# ═══════════════════════════════════════════

@app.route("/jobs", methods=["GET"])
def get_jobs():
    jobs = load_json(JOBS_FILE, [])
    return jsonify(jobs), 200

# ═══════════════════════════════════════════
#  APPLY JOB
# ═══════════════════════════════════════════

@app.route("/apply", methods=["POST"])
def apply_job():
    data = request.json

    apps = load_json(APPLICATIONS_FILE, {})

    email = data.get("email")
    job_id = data.get("job_id")

    if email not in apps:
        apps[email] = []

    apps[email].append(job_id)
    save_json(APPLICATIONS_FILE, apps)

    return jsonify({"message": "Applied successfully"}), 200


# ═══════════════════════════════════════════
#  SEND MESSAGE
# ═══════════════════════════════════════════

@app.route("/chat/send", methods=["POST"])
def send_message():
    try:
        data = request.json
        sender   = data.get("from", "").strip().lower()
        receiver = data.get("to", "").strip().lower()
        text     = data.get("message", "").strip()

        if not sender or not receiver or not text:
            return jsonify({"error": "Missing fields"}), 400

        chats = load_json(CHATS_FILE, {})

        # Canonical room key: alphabetically sorted pair
        room = "__".join(sorted([sender, receiver]))
        if room not in chats:
            chats[room] = []

        chats[room].append({
            "from":      sender,
            "to":        receiver,
            "message":   text,
            "timestamp": datetime.datetime.utcnow().isoformat()
        })
        save_json(CHATS_FILE, chats)

        return jsonify({"message": "Sent"}), 200

    except Exception as e:
        print("CHAT SEND ERROR:", e)
        return jsonify({"error": "Server error"}), 500


# ═══════════════════════════════════════════
#  GET MESSAGES
# ═══════════════════════════════════════════

@app.route("/chat/<user1>/<user2>", methods=["GET"])
def get_messages(user1, user2):
    chats = load_json(CHATS_FILE, {})
    room  = "__".join(sorted([user1.lower(), user2.lower()]))
    return jsonify(chats.get(room, [])), 200


# ═══════════════════════════════════════════
#  LIST ALL USERS (for connections / search)
# ═══════════════════════════════════════════

@app.route("/users", methods=["GET"])
def list_users():
    users = load_json(USERS_FILE, [])
    safe  = [{k: v for k, v in u.items() if k != "password"} for u in users]
    return jsonify(safe), 200


# ═══════════════════════════════════════════
#  DELETE ACCOUNT
# ═══════════════════════════════════════════

@app.route("/delete", methods=["POST"])
def delete_account():
    data  = request.json
    email = data.get("email", "").strip().lower()
    pw    = data.get("password", "")

    users = load_json(USERS_FILE, [])
    new_users = [u for u in users if not (u["email"].lower() == email and u.get("password") == hash_pw(pw))]

    if len(new_users) == len(users):
        return jsonify({"error": "Invalid credentials"}), 401

    save_json(USERS_FILE, new_users)
    return jsonify({"message": "Account deleted"}), 200


# ═══════════════════════════════════════════
#  CHANGE PASSWORD
# ═══════════════════════════════════════════

@app.route("/change-password", methods=["POST"])
def change_password():
    data     = request.json
    email    = data.get("email", "").strip().lower()
    old_pw   = data.get("old_password", "")
    new_pw   = data.get("new_password", "")

    if not new_pw or len(new_pw) < 6:
        return jsonify({"error": "New password must be at least 6 characters"}), 400

    users = load_json(USERS_FILE, [])
    for u in users:
        if u["email"].lower() == email:
            if u.get("password") != hash_pw(old_pw):
                return jsonify({"error": "Current password incorrect"}), 401
            u["password"] = hash_pw(new_pw)
            save_json(USERS_FILE, users)
            return jsonify({"message": "Password changed successfully"}), 200

    return jsonify({"error": "User not found"}), 404

# ═══════════════════════════════════════════
#  NOTIFICATIONS
# ═══════════════════════════════════════════

@app.route("/notify", methods=["POST"])
def notify():
    data = request.json
    notes = load_json(NOTIFICATIONS_FILE, [])

    notes.append({
        "msg": data.get("msg"),
        "time": datetime.datetime.utcnow().isoformat()
    })

    save_json(NOTIFICATIONS_FILE, notes)
    return jsonify({"message": "Notified"}), 200


@app.route("/notifications", methods=["GET"])
def get_notifications():
    return jsonify(load_json(NOTIFICATIONS_FILE, [])), 200

if __name__ == "__main__":
    print("✅ Connectify backend starting on http://localhost:5000")
    app.run(debug=True, port=5000)
