const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const submissions = [];
let nextSubmissionId = 1;
const tracks = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
];
const statuses = ["Pending", "In Review", "Completed"];
const skillOptions = ["HTML", "CSS", "JavaScript", "Node.js"];
const taskStats = [
  { label: "Tasks Started", value: "5" },
  { label: "Validated Entries", value: () => String(submissions.length) },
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
app.use(express.static(path.join(__dirname, "public")));
app.use("/bootstrap", express.static(path.join(__dirname, "node_modules/bootstrap/dist")));

app.get("/", (req, res) => {
  res.render("index", {
    pageTitle: "Task 5 REST API",
    submissions,
    tracks,
    statuses,
    skillOptions,
    taskStats: getTaskStats(),
    form: emptyForm,
    errors: {},
  });
});

app.post("/submit", (req, res) => {
  const form = normalizeForm(req.body);
  const errors = validateForm(form);

  if (Object.keys(errors).length > 0) {
    return res.status(422).render("index", {
      pageTitle: "Task 5 REST API",
      submissions,
      tracks,
      statuses,
      skillOptions,
      taskStats: getTaskStats(),
      form,
      errors,
    });
  }

  const submission = createSubmission({
    fullName: form.fullName,
    email: form.email,
    phone: form.phone,
    track: form.track,
    experience: form.experience,
    skills: form.skills,
    status: "Pending",
    message: form.message,
  });

  submissions.unshift(submission);
  res.render("success", {
    pageTitle: "Submission Received",
    submission,
  });
});

app.get("/api/submissions", (req, res) => {
  res.json({ data: submissions });
});

app.get("/api/submissions/:id", (req, res) => {
  const submission = findSubmission(req.params.id);

  if (!submission) {
    return res.status(404).json({ error: "Submission not found." });
  }

  res.json({ data: submission });
});

app.post("/api/submissions", (req, res) => {
  const payload = normalizeApiSubmission(req.body);
  const errors = validateApiSubmission(payload);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const submission = createSubmission(payload);
  submissions.unshift(submission);
  res.status(201).json({ data: submission });
});

app.put("/api/submissions/:id", (req, res) => {
  const submission = findSubmission(req.params.id);

  if (!submission) {
    return res.status(404).json({ error: "Submission not found." });
  }

  const payload = normalizeApiSubmission(req.body);
  const errors = validateApiSubmission(payload);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  Object.assign(submission, payload, {
    updatedAt: new Date().toLocaleString(),
  });

  res.json({ data: submission });
});

app.delete("/api/submissions/:id", (req, res) => {
  const index = submissions.findIndex((submission) => submission.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ error: "Submission not found." });
  }

  const [deleted] = submissions.splice(index, 1);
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

function createSubmission(payload) {
  return {
    id: nextSubmissionId++,
    ...payload,
    submittedAt: new Date().toLocaleString(),
  };
}

function findSubmission(id) {
  return submissions.find((submission) => submission.id === Number(id));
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
