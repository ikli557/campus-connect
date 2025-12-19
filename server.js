const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const session = require("express-session");

const app = express();
const db = new sqlite3.Database("./database.db");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

app.use(
  session({
    secret: "findafriend_secret",
    resave: false,
    saveUninitialized: true,
  })
);

/* ---------- DATABASE ---------- */
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT,
      password TEXT,
      role TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      date TEXT
    )
  `);

  // Default admin
  db.get("SELECT * FROM users WHERE username='admin'", (err, row) => {
    if (!row) {
      db.run(
        "INSERT INTO users (username, password, role) VALUES ('admin','admin123','admin')"
      );
      console.log("Admin created → admin / admin123");
    }
  });
});

/* ---------- LOGIN ---------- */
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, user) => {
      if (!user) return res.status(401).json({ message: "Invalid login" });

      req.session.user = user;
      res.json({ role: user.role });
    }
  );
});

/* ---------- EVENTS ---------- */
app.get("/events", (req, res) => {
  db.all("SELECT * FROM events ORDER BY date", (err, rows) => {
    res.json(rows);
  });
});

app.post("/events", (req, res) => {
  if (!req.session.user || req.session.user.role !== "admin") {
    return res.status(403).json({ message: "Admins only" });
  }

  const { title, description, date } = req.body;
  db.run(
    "INSERT INTO events (title, description, date) VALUES (?,?,?)",
    [title, description, date],
    () => res.json({ message: "Event added" })
  );
});

/* ---------- START SERVER ---------- */
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
