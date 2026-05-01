const form = document.querySelector("#internForm");
const routeLinks = document.querySelectorAll("[data-route-link]");
const routePanels = document.querySelectorAll("[data-route-panel]");
const apiForm = document.querySelector("#apiForm");
const apiList = document.querySelector("#apiList");
const apiFeedback = document.querySelector("#apiFeedback");
const apiAuthBanner = document.querySelector("#apiAuthBanner");
const apiSubmitButton = document.querySelector("#apiSubmitButton");
const apiResetButton = document.querySelector("#apiResetButton");
const apiRefreshButton = document.querySelector("#apiRefreshButton");
const externalForm = document.querySelector("#externalForm");
const externalList = document.querySelector("#externalList");
const externalFeedback = document.querySelector("#externalFeedback");
const externalAuthBanner = document.querySelector("#externalAuthBanner");
const serverAuthBanner = document.querySelector("#serverAuthBanner");
const serverFeedback = document.querySelector("#serverFeedback");
const jobList = document.querySelector("#jobList");
const cacheStatus = document.querySelector("#cacheStatus");
const startReportJobButton = document.querySelector("#startReportJobButton");
const refreshJobsButton = document.querySelector("#refreshJobsButton");
const refreshCacheButton = document.querySelector("#refreshCacheButton");
const clearCacheButton = document.querySelector("#clearCacheButton");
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
  const allowedRoutes = ["profile", "auth", "progress", "submissions", "api", "external", "server"];
  const activeRoute = allowedRoutes.includes(route) ? route : "profile";

  routeLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.routeLink === activeRoute);
  });

  routePanels.forEach((panel) => {
    panel.classList.toggle("is-route-hidden", panel.dataset.routePanel !== activeRoute);
  });

  if (activeRoute === "api") {
    loadApiSubmissions();
  }

  if (activeRoute === "server") {
    loadServerOperations();
  }
}

function refreshDynamicState() {
  updateMessageCount();
  updateSkillPreview();
  updatePasswordStrength();
  updateReadiness();
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await response.json();

  if (!response.ok) {
    const message = data.error || Object.values(data.errors || {}).join(" ");
    throw new Error(message || "API request failed.");
  }

  return data;
}

function getApiPayload() {
  const formData = new FormData(apiForm);
  return {
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    track: formData.get("track"),
    status: formData.get("status"),
    message: formData.get("message"),
    skills: ["API", "Fetch"],
  };
}

function setApiFeedback(text, type = "muted") {
  apiFeedback.textContent = text;
  apiFeedback.dataset.type = type;
}

function resetApiForm() {
  apiForm.reset();
  document.querySelector("#apiId").value = "";
  apiSubmitButton.textContent = "Create via API";
  setApiFeedback("");
}

async function loadApiSubmissions() {
  if (!isApiAuthenticated()) {
    apiList.innerHTML = '<p class="api-error">Login required to fetch API data.</p>';
    return;
  }

  apiList.innerHTML = '<p class="empty-state">Loading API data...</p>';

  try {
    const response = await apiRequest("/api/submissions");
    renderApiSubmissions(response.data);
  } catch (error) {
    apiList.innerHTML = `<p class="api-error">${error.message}</p>`;
  }
}

function renderApiSubmissions(items) {
  apiList.innerHTML = "";

  if (items.length === 0) {
    apiList.innerHTML = '<p class="empty-state">No API records yet.</p>';
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "api-card";
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(item.fullName)}</strong>
        <span>${escapeHtml(item.email)}</span>
        <small>${escapeHtml(item.track)} | ${escapeHtml(item.status || "Pending")} | #${item.id}</small>
      </div>
      <p>${escapeHtml(item.message)}</p>
      <div class="api-card-actions">
        <button class="btn btn-outline-success btn-sm" type="button" data-api-edit="${item.id}">Edit</button>
        <button class="btn btn-outline-danger btn-sm" type="button" data-api-delete="${item.id}">Delete</button>
      </div>
    `;
    apiList.appendChild(card);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function submitApiForm(event) {
  event.preventDefault();

  if (!isApiAuthenticated()) {
    setApiFeedback("Login required to create or update API records.", "error");
    window.location.hash = "auth";
    return;
  }

  const id = document.querySelector("#apiId").value;
  const payload = getApiPayload();
  const method = id ? "PUT" : "POST";
  const url = id ? `/api/submissions/${id}` : "/api/submissions";

  try {
    await apiRequest(url, {
      method,
      body: JSON.stringify(payload),
    });
    setApiFeedback(id ? "API record updated." : "API record created.", "success");
    resetApiForm();
    await loadApiSubmissions();
  } catch (error) {
    setApiFeedback(error.message, "error");
  }
}

async function handleApiListClick(event) {
  const editId = event.target.dataset.apiEdit;
  const deleteId = event.target.dataset.apiDelete;

  if (editId) {
    try {
      const response = await apiRequest(`/api/submissions/${editId}`);
      const item = response.data;
      document.querySelector("#apiId").value = item.id;
      document.querySelector("#apiFullName").value = item.fullName;
      document.querySelector("#apiEmail").value = item.email;
      document.querySelector("#apiTrack").value = item.track;
      document.querySelector("#apiStatus").value = item.status || "Pending";
      document.querySelector("#apiMessage").value = item.message;
      apiSubmitButton.textContent = "Update via API";
      setApiFeedback(`Editing API record #${item.id}.`, "muted");
    } catch (error) {
      setApiFeedback(error.message, "error");
    }
  }

  if (deleteId) {
    try {
      await apiRequest(`/api/submissions/${deleteId}`, { method: "DELETE" });
      setApiFeedback(`Deleted API record #${deleteId}.`, "success");
      await loadApiSubmissions();
    } catch (error) {
      setApiFeedback(error.message, "error");
    }
  }
}

function isApiAuthenticated() {
  return apiAuthBanner?.dataset.authenticated === "true";
}

async function submitExternalSearch(event) {
  event.preventDefault();

  if (externalAuthBanner?.dataset.authenticated !== "true") {
    externalFeedback.textContent = "Login required to use the external API.";
    externalFeedback.dataset.type = "error";
    window.location.hash = "auth";
    return;
  }

  const query = new FormData(externalForm).get("query");
  externalFeedback.textContent = "Searching GitHub...";
  externalFeedback.dataset.type = "muted";
  externalList.innerHTML = '<p class="empty-state">Loading external API results...</p>';

  try {
    const response = await apiRequest(`/api/external/github?query=${encodeURIComponent(query)}`);
    externalFeedback.textContent = `${response.cached ? "Loaded from server cache" : `Fetched from ${response.source}`}.`;
    externalFeedback.dataset.type = "success";
    renderExternalResults(response.data);
  } catch (error) {
    externalFeedback.textContent = error.message;
    externalFeedback.dataset.type = "error";
    externalList.innerHTML = '<p class="api-error">External API request failed.</p>';
  }
}

function renderExternalResults(items) {
  if (items.length === 0) {
    externalList.innerHTML = '<p class="empty-state">No repositories found.</p>';
    return;
  }

  externalList.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "external-card";
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(item.name)}</strong>
        <span>${escapeHtml(item.language)} | ${item.stars} stars</span>
      </div>
      <p>${escapeHtml(item.description)}</p>
      <a href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">Open repository</a>
    `;
    externalList.appendChild(card);
  });
}

function isServerAuthenticated() {
  return serverAuthBanner?.dataset.authenticated === "true";
}

function setServerFeedback(text, type = "muted") {
  serverFeedback.textContent = text;
  serverFeedback.dataset.type = type;
}

async function loadServerOperations() {
  if (!isServerAuthenticated()) {
    jobList.innerHTML = '<p class="api-error">Login required to load server jobs.</p>';
    cacheStatus.innerHTML = '<p class="api-error">Login required to inspect cache status.</p>';
    return;
  }

  await Promise.all([loadJobs(), loadCacheStatus()]);
}

async function startReportJob() {
  if (!isServerAuthenticated()) {
    setServerFeedback("Login required to start background jobs.", "error");
    window.location.hash = "auth";
    return;
  }

  try {
    const response = await apiRequest("/api/jobs/report", { method: "POST", body: "{}" });
    setServerFeedback(`Queued ${response.data.type} job #${response.data.id}.`, "success");
    await loadJobs();
  } catch (error) {
    setServerFeedback(error.message, "error");
  }
}

async function loadJobs() {
  jobList.innerHTML = '<p class="empty-state">Loading jobs...</p>';

  try {
    const response = await apiRequest("/api/jobs");
    renderJobs(response.data);
  } catch (error) {
    jobList.innerHTML = `<p class="api-error">${escapeHtml(error.message)}</p>`;
  }
}

function renderJobs(items) {
  if (items.length === 0) {
    jobList.innerHTML = '<p class="empty-state">No background jobs yet.</p>';
    return;
  }

  jobList.innerHTML = "";
  items.forEach((job) => {
    const card = document.createElement("article");
    card.className = "job-card";
    const result = job.result
      ? `Total submissions: ${job.result.totalSubmissions}; latest: ${job.result.latestSubmission}`
      : "Result pending";
    card.innerHTML = `
      <div>
        <strong>#${job.id} ${escapeHtml(job.type)}</strong>
        <span>${escapeHtml(job.status)} | ${escapeHtml(job.updatedAt)}</span>
      </div>
      <p>${escapeHtml(result)}</p>
    `;
    jobList.appendChild(card);
  });
}

async function loadCacheStatus() {
  cacheStatus.innerHTML = '<p class="empty-state">Loading cache status...</p>';

  try {
    const response = await apiRequest("/api/cache/status");
    renderCacheStatus(response.data);
  } catch (error) {
    cacheStatus.innerHTML = `<p class="api-error">${escapeHtml(error.message)}</p>`;
  }
}

function renderCacheStatus(status) {
  const entries = status.entries.map((entry) => (
    `<li><strong>${escapeHtml(entry.key)}</strong><span>${entry.ttlSeconds}s left</span></li>`
  )).join("");

  cacheStatus.innerHTML = `
    <div class="cache-summary">
      <span>Entries: <strong>${status.entryCount}</strong></span>
      <span>Hits: <strong>${status.hits}</strong></span>
      <span>Misses: <strong>${status.misses}</strong></span>
      <span>TTL: <strong>${status.ttlSeconds}s</strong></span>
    </div>
    <ul class="cache-entry-list">${entries || "<li>No active cache entries.</li>"}</ul>
  `;
}

async function clearServerCache() {
  if (!isServerAuthenticated()) {
    setServerFeedback("Login required to clear cache.", "error");
    window.location.hash = "auth";
    return;
  }

  try {
    const response = await apiRequest("/api/cache", { method: "DELETE" });
    setServerFeedback("Server cache cleared.", "success");
    renderCacheStatus(response.data);
  } catch (error) {
    setServerFeedback(error.message, "error");
  }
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
apiForm.addEventListener("submit", submitApiForm);
apiList.addEventListener("click", handleApiListClick);
apiResetButton.addEventListener("click", resetApiForm);
apiRefreshButton.addEventListener("click", loadApiSubmissions);
externalForm.addEventListener("submit", submitExternalSearch);
startReportJobButton.addEventListener("click", startReportJob);
refreshJobsButton.addEventListener("click", loadJobs);
refreshCacheButton.addEventListener("click", loadCacheStatus);
clearCacheButton.addEventListener("click", clearServerCache);
renderRoute();
refreshDynamicState();
