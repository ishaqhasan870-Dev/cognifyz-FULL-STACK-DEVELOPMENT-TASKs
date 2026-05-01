const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const submissions = [];

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index", {
    pageTitle: "Task 1 Form",
    submissions,
  });
});

app.post("/submit", (req, res) => {
  const submission = {
    fullName: req.body.fullName || "Not provided",
    email: req.body.email || "Not provided",
    track: req.body.track || "Not selected",
    message: req.body.message || "No message added",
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
