const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const submissions = [];
const tracks = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
];
const skillOptions = ["HTML", "CSS", "JavaScript", "Node.js"];
const taskStats = [
  { label: "Tasks Started", value: "4" },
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
app.use(express.static(path.join(__dirname, "public")));
app.use("/bootstrap", express.static(path.join(__dirname, "node_modules/bootstrap/dist")));

app.get("/", (req, res) => {
  res.render("index", {
    pageTitle: "Task 4 Dynamic Validation",
    submissions,
    tracks,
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
      pageTitle: "Task 4 Dynamic Validation",
      submissions,
      tracks,
      skillOptions,
      taskStats: getTaskStats(),
      form,
      errors,
    });
  }

  const submission = {
    fullName: form.fullName,
    email: form.email,
    phone: form.phone,
    track: form.track,
    experience: form.experience,
    skills: form.skills,
    message: form.message,
    submittedAt: new Date().toLocaleString(),
  };

  submissions.unshift(submission);
  res.render("success", {
    pageTitle: "Submission Received",
    submission,
  });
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

function isStrongPassword(password) {
  return password.length >= 8
    && /[A-Z]/.test(password)
    && /[a-z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
}
