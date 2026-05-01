const fs = require("fs");
const path = require("path");

const databasePath = path.join(__dirname, "data", "database.json");

const initialState = {
  meta: {
    nextSubmissionId: 1,
    nextUserId: 1,
  },
  users: [],
  sessions: [],
  submissions: [],
};

function readDatabase() {
  ensureDatabaseFile();
  return JSON.parse(fs.readFileSync(databasePath, "utf8"));
}

function writeDatabase(database) {
  fs.writeFileSync(databasePath, `${JSON.stringify(database, null, 2)}\n`);
}

function ensureDatabaseFile() {
  const directory = path.dirname(databasePath);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }

  if (!fs.existsSync(databasePath)) {
    writeDatabase(initialState);
  }
}

function listSubmissions() {
  return readDatabase().submissions;
}

function findSubmission(id) {
  return listSubmissions().find((submission) => submission.id === Number(id));
}

function createSubmission(payload) {
  const database = readDatabase();
  const submission = {
    id: database.meta.nextSubmissionId++,
    ...payload,
    submittedAt: new Date().toLocaleString(),
  };

  database.submissions.unshift(submission);
  writeDatabase(database);
  return submission;
}

function updateSubmission(id, payload) {
  const database = readDatabase();
  const submission = database.submissions.find((item) => item.id === Number(id));

  if (!submission) {
    return null;
  }

  Object.assign(submission, payload, {
    updatedAt: new Date().toLocaleString(),
  });
  writeDatabase(database);
  return submission;
}

function deleteSubmission(id) {
  const database = readDatabase();
  const index = database.submissions.findIndex((submission) => submission.id === Number(id));

  if (index === -1) {
    return null;
  }

  const [deleted] = database.submissions.splice(index, 1);
  writeDatabase(database);
  return deleted;
}

function findUserByEmail(email) {
  return readDatabase().users.find((user) => user.email === email);
}

function findUserById(id) {
  return readDatabase().users.find((user) => user.id === Number(id));
}

function createUser(payload) {
  const database = readDatabase();
  const user = {
    id: database.meta.nextUserId++,
    ...payload,
    createdAt: new Date().toLocaleString(),
  };

  database.users.push(user);
  writeDatabase(database);
  return user;
}

function createSession(payload) {
  const database = readDatabase();
  database.sessions = database.sessions.filter((session) => session.expiresAt > Date.now());
  database.sessions.push(payload);
  writeDatabase(database);
  return payload;
}

function findSession(id) {
  const database = readDatabase();
  const session = database.sessions.find((item) => item.id === id);

  if (!session || session.expiresAt <= Date.now()) {
    return null;
  }

  return session;
}

function updateSession(id, payload) {
  const database = readDatabase();
  const session = database.sessions.find((item) => item.id === id);

  if (!session) {
    return null;
  }

  Object.assign(session, payload);
  writeDatabase(database);
  return session;
}

function deleteSession(id) {
  const database = readDatabase();
  database.sessions = database.sessions.filter((session) => session.id !== id);
  writeDatabase(database);
}

module.exports = {
  createSession,
  createSubmission,
  createUser,
  deleteSession,
  deleteSubmission,
  findSession,
  findSubmission,
  findUserByEmail,
  findUserById,
  listSubmissions,
  updateSubmission,
  updateSession,
};
