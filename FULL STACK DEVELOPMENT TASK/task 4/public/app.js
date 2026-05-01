const form = document.querySelector("#internForm");
const routeLinks = document.querySelectorAll("[data-route-link]");
const routePanels = document.querySelectorAll("[data-route-panel]");
const message = document.querySelector("#message");
const messageCount = document.querySelector("#messageCount");
const skillChips = document.querySelector("#skillChips");
const strengthBar = document.querySelector("#strengthBar");
const readinessScore = document.querySelector("#readinessScore");
const fields = {
  fullName: document.querySelector("#fullName"),
  email: document.querySelector("#email"),
  phone: document.querySelector("#phone"),
  track: document.querySelector("#track"),
  password: document.querySelector("#password"),
  confirmPassword: document.querySelector("#confirmPassword"),
  message,
  availability: document.querySelector("#availability"),
};

function setError(name, text) {
  const target = document.querySelector(`#${name}Error`);
  if (target) {
    target.textContent = text;
  }
}

function selectedSkills() {
  return [...document.querySelectorAll("input[name='skills']:checked")].map((item) => item.value);
}

function selectedExperience() {
  return document.querySelector("input[name='experience']:checked");
}

function passwordScore(password) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  return checks.filter(Boolean).length;
}

function updateMessageCount() {
  const length = message.value.trim().length;
  messageCount.textContent = length;
  messageCount.style.color = length >= 15 ? "#1f7a4d" : "#b42318";
}

function updateSkillPreview() {
  const skills = selectedSkills();
  skillChips.innerHTML = "";

  if (skills.length === 0) {
    skillChips.innerHTML = '<span class="muted-chip">No skills selected</span>';
    return;
  }

  skills.forEach((skill) => {
    const chip = document.createElement("span");
    chip.className = "skill-chip";
    chip.textContent = skill;
    skillChips.appendChild(chip);
  });
}

function updatePasswordStrength() {
  const score = passwordScore(fields.password.value);
  strengthBar.style.width = `${score * 20}%`;
  strengthBar.dataset.level = score >= 4 ? "strong" : score >= 3 ? "medium" : "weak";
}

function updateReadiness() {
  const checks = [
    fields.fullName.value.trim().length >= 3,
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim()),
    /^[0-9+\-\s()]{7,15}$/.test(fields.phone.value.trim()),
    Boolean(fields.track.value),
    Boolean(selectedExperience()),
    selectedSkills().length >= 2,
    passwordScore(fields.password.value) >= 5,
    fields.password.value === fields.confirmPassword.value && fields.confirmPassword.value.length > 0,
    fields.message.value.trim().length >= 15,
    fields.availability.checked,
  ];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  readinessScore.textContent = score;
}

function validateClientForm() {
  let valid = true;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[0-9+\-\s()]{7,15}$/;

  [
    "fullName",
    "email",
    "phone",
    "track",
    "experience",
    "skills",
    "password",
    "confirmPassword",
    "message",
    "availability",
  ].forEach((name) => setError(name, ""));

  if (fields.fullName.value.trim().length < 3) {
    setError("fullName", "Enter at least 3 characters.");
    valid = false;
  }

  if (!emailPattern.test(fields.email.value.trim())) {
    setError("email", "Enter a valid email address.");
    valid = false;
  }

  if (!phonePattern.test(fields.phone.value.trim())) {
    setError("phone", "Enter a valid phone number.");
    valid = false;
  }

  if (!fields.track.value) {
    setError("track", "Choose a development track.");
    valid = false;
  }

  if (!selectedExperience()) {
    setError("experience", "Select your experience level.");
    valid = false;
  }

  if (selectedSkills().length < 2) {
    setError("skills", "Choose at least two skills.");
    valid = false;
  }

  if (passwordScore(fields.password.value) < 5) {
    setError("password", "Use 8+ characters with uppercase, lowercase, number, and symbol.");
    valid = false;
  }

  if (fields.password.value !== fields.confirmPassword.value) {
    setError("confirmPassword", "Passwords must match.");
    valid = false;
  }

  if (fields.message.value.trim().length < 15) {
    setError("message", "Describe your project goal in at least 15 characters.");
    valid = false;
  }

  if (!fields.availability.checked) {
    setError("availability", "Confirm your availability.");
    valid = false;
  }

  return valid;
}

function renderRoute() {
  const route = window.location.hash.replace("#", "") || "profile";
  const allowedRoutes = ["profile", "progress", "submissions"];
  const activeRoute = allowedRoutes.includes(route) ? route : "profile";

  routeLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.routeLink === activeRoute);
  });

  routePanels.forEach((panel) => {
    panel.classList.toggle("is-route-hidden", panel.dataset.routePanel !== activeRoute);
  });
}

function refreshDynamicState() {
  updateMessageCount();
  updateSkillPreview();
  updatePasswordStrength();
  updateReadiness();
}

form.addEventListener("submit", (event) => {
  refreshDynamicState();
  if (!validateClientForm()) {
    event.preventDefault();
    window.location.hash = "profile";
  }
});

document.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("input", refreshDynamicState);
  field.addEventListener("change", refreshDynamicState);
});

window.addEventListener("hashchange", renderRoute);
renderRoute();
refreshDynamicState();
