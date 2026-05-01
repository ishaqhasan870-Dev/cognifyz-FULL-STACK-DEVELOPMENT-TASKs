const express = require("express");
const crypto = require("crypto");
const path = require("path");
const database = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_COOKIE = "internSession";
const SESSION_TTL_MS = 1000 * 60 * 60 * 4;
const tracks = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
];
const statuses = ["Pending", "In Review", "Completed"];
const skillOptions = ["HTML", "CSS", "JavaScript", "Node.js"];
const taskStats = [
  { label: "Tasks Started", value: "6" },
  { label: "Saved Entries", value: () => String(database.listSubmissions().length) },
  { label: "Skills Tracked", value: String(skillOptions.length) },
];

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  track: "",
  experience: "",
  skills: [],
  password: "",
  confirmPassword: "",
  availability: "",
  message: "",
};

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(loadCurrentUser);
app.use(express.static(path.join(__dirname, "public")));
app.use("/bootstrap", express.static(path.join(__dirname, "node_modules/bootstrap/dist")));

app.get("/", (req, res) => {
  res.render("index", {
    pageTitle: "Task 6 Database Auth",
    submissions: database.listSubmissions(),
    tracks,
    statuses,
    skillOptions,
    taskStats: getTaskStats(),
    currentUser: req.currentUser,
    authMessage: req.query.auth || "",
    form: emptyForm,
    errors: {},
  });
});

app.post("/submit", (req, res) => {
  const form = normalizeForm(req.body);
  const errors = validateForm(form);

  if (Object.keys(errors).length > 0) {
    return res.status(422).render("index", {
      pageTitle: "Task 6 Database Auth",
      submissions: database.listSubmissions(),
      tracks,
      statuses,
      skillOptions,
      taskStats: getTaskStats(),
      currentUser: req.currentUser,
      authMessage: "",
      form,
      errors,
    });
  }

  const submission = database.createSubmission({
    fullName: form.fullName,
    email: form.email,
    phone: form.phone,
    track: form.track,
    experience: form.experience,
    skills: form.skills,
    status: "Pending",
    message: form.message,
  });

  res.render("success", {
    pageTitle: "Submission Received",
    submission,
  });
});

app.post("/register", (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !isStrongPassword(password)) {
    return res.redirect("/#auth");
  }

  if (database.findUserByEmail(email)) {
    return res.redirect("/?auth=Account already exists#auth");
  }

  const user = database.createUser({
    name,
    email,
    passwordHash: hashPassword(password),
  });

  startSession(res, user);
  res.redirect("/?auth=Account created#api");
});

app.post("/login", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const user = database.findUserByEmail(email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.redirect("/?auth=Invalid login#auth");
  }

  startSession(res, user);
  res.redirect("/?auth=Logged in#api");
});

app.post("/logout", (req, res) => {
  const sessionId = getCookie(req, SESSION_COOKIE);

  if (sessionId) {
    database.deleteSession(sessionId);
  }

  res.setHeader("Set-Cookie", clearSessionCookie());
  res.redirect("/?auth=Logged out#auth");
});

app.get("/api/session", (req, res) => {
  res.json({ authenticated: Boolean(req.currentUser), user: safeUser(req.currentUser) });
});

app.get("/api/submissions", requireAuth, (req, res) => {
  res.json({ data: database.listSubmissions() });
});

app.get("/api/submissions/:id", requireAuth, (req, res) => {
  const submission = database.findSubmission(req.params.id);

  if (!submission) {
    return res.status(404).json({ error: "Submission not found." });
  }

  res.json({ data: submission });
});

app.post("/api/submissions", requireAuth, (req, res) => {
  const payload = normalizeApiSubmission(req.body);
  const errors = validateApiSubmission(payload);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const submission = database.createSubmission({
    ...payload,
    createdBy: req.currentUser.id,
  });
  res.status(201).json({ data: submission });
});

app.put("/api/submissions/:id", requireAuth, (req, res) => {
  const submission = database.findSubmission(req.params.id);

  if (!submission) {
    return res.status(404).json({ error: "Submission not found." });
  }

  if (!canManageSubmission(req.currentUser, submission)) {
    return res.status(403).json({ error: "You are not allowed to update this submission." });
  }

  const payload = normalizeApiSubmission(req.body);
  const errors = validateApiSubmission(payload);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const updated = database.updateSubmission(req.params.id, {
    ...payload,
    createdBy: submission.createdBy || req.currentUser.id,
  });

  res.json({ data: updated });
});

app.delete("/api/submissions/:id", requireAuth, (req, res) => {
  const submission = database.findSubmission(req.params.id);

  if (!submission) {
    return res.status(404).json({ error: "Submission not found." });
  }

  if (!canManageSubmission(req.currentUser, submission)) {
    return res.status(403).json({ error: "You are not allowed to delete this submission." });
  }

  const deleted = database.deleteSubmission(req.params.id);
  res.json({ data: deleted });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

function normalizeForm(body) {
  const skills = Array.isArray(body.skills)
    ? body.skills
    : body.skills
      ? [body.skills]
      : [];

  return {
    fullName: String(body.fullName || "").trim(),
    email: String(body.email || "").trim().toLowerCase(),
    phone: String(body.phone || "").trim(),
    track: String(body.track || "").trim(),
    experience: String(body.experience || "").trim(),
    skills: skills.map((skill) => String(skill).trim()).filter(Boolean),
    password: String(body.password || ""),
    confirmPassword: String(body.confirmPassword || ""),
    availability: String(body.availability || "").trim(),
    message: String(body.message || "").trim(),
  };
}

function normalizeApiSubmission(body) {
  return {
    fullName: String(body.fullName || "").trim(),
    email: String(body.email || "").trim().toLowerCase(),
    phone: String(body.phone || "Not provided").trim(),
    track: String(body.track || "").trim(),
    experience: String(body.experience || "API Entry").trim(),
    skills: Array.isArray(body.skills) ? body.skills : [],
    status: String(body.status || "Pending").trim(),
    message: String(body.message || "").trim(),
  };
}

function validateForm(form) {
  const errors = {};
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[0-9+\-\s()]{7,15}$/;

  if (form.fullName.length < 3) {
    errors.fullName = "Enter at least 3 characters.";
  }

  if (!emailPattern.test(form.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!phonePattern.test(form.phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!tracks.includes(form.track)) {
    errors.track = "Choose a development track.";
  }

  if (!form.experience) {
    errors.experience = "Select your experience level.";
  }

  if (form.skills.length < 2) {
    errors.skills = "Choose at least two skills.";
  }

  if (!isStrongPassword(form.password)) {
    errors.password = "Use 8+ characters with uppercase, lowercase, number, and symbol.";
  }

  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = "Passwords must match.";
  }

  if (form.availability !== "on") {
    errors.availability = "Confirm your availability.";
  }

  if (form.message.length < 15) {
    errors.message = "Describe your project goal in at least 15 characters.";
  }

  return errors;
}

function getTaskStats() {
  return taskStats.map((item) => ({
    label: item.label,
    value: typeof item.value === "function" ? item.value() : item.value,
  }));
}

function validateApiSubmission(payload) {
  const errors = {};
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (payload.fullName.length < 3) {
    errors.fullName = "Enter at least 3 characters.";
  }

  if (!emailPattern.test(payload.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!tracks.includes(payload.track)) {
    errors.track = "Choose a valid development track.";
  }

  if (!statuses.includes(payload.status)) {
    errors.status = "Choose a valid status.";
  }

  if (payload.message.length < 15) {
    errors.message = "Describe the API entry in at least 15 characters.";
  }

  return errors;
}

function isStrongPassword(password) {
  return password.length >= 8
    && /[A-Z]/.test(password)
    && /[a-z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, hash] = String(storedHash || "").split(":");

  if (!salt || !hash) {
    return false;
  }

  const actual = Buffer.from(hash, "hex");
  const expected = crypto.scryptSync(password, salt, 64);
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function startSession(res, user) {
  const session = database.createSession({
    id: crypto.randomBytes(32).toString("hex"),
    userId: user.id,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=${session.id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_MS / 1000}`);
}

function clearSessionCookie() {
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

function loadCurrentUser(req, res, next) {
  const sessionId = getCookie(req, SESSION_COOKIE);
  const session = sessionId ? database.findSession(sessionId) : null;

  req.currentUser = session ? database.findUserById(session.userId) : null;
  next();
}

function requireAuth(req, res, next) {
  if (!req.currentUser) {
    return res.status(401).json({ error: "Login required to use the API." });
  }

  next();
}

function getCookie(req, name) {
  const cookies = String(req.headers.cookie || "").split(";").map((item) => item.trim());
  const match = cookies.find((cookie) => cookie.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : "";
}

function safeUser(user) {
  return user ? { id: user.id, name: user.name, email: user.email } : null;
}

function canManageSubmission(user, submission) {
  return !submission.createdBy || submission.createdBy === user.id;
}
