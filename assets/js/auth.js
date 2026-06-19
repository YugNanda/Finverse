/* =========================================================
   CIPHERVAULT — auth.js
   Lightweight client-side session layer.

   IMPORTANT: This is a front-end-only demo auth system.
   Credentials are hashed (SHA-256) before storage, but
   everything lives in the browser's localStorage — there is
   no server validating anything. Do NOT treat this as real
   authentication for production use; wire it up to a real
   backend (e.g. your MERN auth pattern) before handling
   actual user data.
   ========================================================= */

const CV_USERS_KEY = "cv_users";
const CV_SESSION_KEY = "cv_session";

function cvHash(str) {
  // SHA-256 via CryptoJS (already loaded on every page that needs auth)
  return CryptoJS.SHA256(str).toString();
}

function cvGetUsers() {
  try {
    return JSON.parse(localStorage.getItem(CV_USERS_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function cvSaveUsers(users) {
  localStorage.setItem(CV_USERS_KEY, JSON.stringify(users));
}

function cvSignup(name, email, password) {
  const users = cvGetUsers();
  const key = email.trim().toLowerCase();
  if (users[key]) {
    return { ok: false, message: "An account with that email already exists." };
  }
  users[key] = { name: name.trim(), email: key, passHash: cvHash(password) };
  cvSaveUsers(users);
  cvStartSession(key, name.trim());
  return { ok: true };
}

function cvLogin(email, password) {
  const users = cvGetUsers();
  const key = email.trim().toLowerCase();
  const user = users[key];
  if (!user || user.passHash !== cvHash(password)) {
    return { ok: false, message: "Invalid email or passphrase." };
  }
  cvStartSession(key, user.name);
  return { ok: true };
}

function cvStartSession(email, name) {
  sessionStorage.setItem(CV_SESSION_KEY, JSON.stringify({ email, name, since: Date.now() }));
}

function cvGetSession() {
  try {
    return JSON.parse(sessionStorage.getItem(CV_SESSION_KEY));
  } catch (e) {
    return null;
  }
}

function cvLogout() {
  sessionStorage.removeItem(CV_SESSION_KEY);
  window.location.href = "index.html";
}

// Guard for pages that require a session (landing, vault)
function cvRequireAuth() {
  const session = cvGetSession();
  if (!session) {
    window.location.href = "index.html";
    return null;
  }
  return session;
}
