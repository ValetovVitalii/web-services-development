const express = require("express");
const mysql = require("mysql2");

const app = express();
// Формалардан (HTML Form) келетін деректерді өңдеу үшін:
const urlencodedParser = express.urlencoded({ extended: false });

// 1. Байланыс пулын орнатамыз
const pool = mysql.createPool({
  connectionLimit: 5,
  host: "localhost",
  user: "root",
  database: "usersdb2",
  password: process.env.DB_PASSWORD || "" // XAMPP-та бос қалдырамыз
});

// 2. Handlebars (hbs) шаблонизаторын баптаймыз
app.set("view engine", "hbs");

// БАСТЫ БЕТ: Пайдаланушылар тізімін дерекқордан алып, экранға шығару
app.get("/", function(req, res) {
  pool.query("SELECT * FROM users", function(err, data) {
    if (err) return console.log(err);
    res.render("index.hbs", { users: data });
  });
});

// ҚОСУ БЕТІ: Қосу формасын ашу (GET)
app.get("/create", function(req, res) {
  res.render("create.hbs");
});

// ҚОСУДЫ ОРЫНДАУ: Форма деректерін алып, дерекқорға жазу (POST)
app.post("/create", urlencodedParser, function(req, res) {
  if (!req.body) return res.sendStatus(400);
  const name = req.body.name;
  const age = req.body.age;

  pool.query("INSERT INTO users (name, age) VALUES (?, ?)", [name, age], function(err) {
    if (err) return console.log(err);
    res.redirect("/"); // Басты бетке қайта бағыттау
  });
});

// ӨҢДЕУ БЕТІ: Қажетті ID бойынша деректі тауып, формаға жазып беру (GET)
app.get("/edit/:id", function(req, res) {
  const id = req.params.id;
  pool.query("SELECT * FROM users WHERE id = ?", [id], function(err, data) {
    if (err) return console.log(err);
    res.render("edit.hbs", { user: data[0] });
  });
});

// ӨҢДЕУДІ ОРЫНДАУ: Өзгерген деректерді дерекқорда жаңарту (POST)
app.post("/edit", urlencodedParser, function(req, res) {
  if (!req.body) return res.sendStatus(400);
  const name = req.body.name;
  const age = req.body.age;
  const id = req.body.id;

  pool.query("UPDATE users SET name = ?, age = ? WHERE id = ?", [name, age, id], function(err) {
    if (err) return console.log(err);
    res.redirect("/");
  });
});

// ӨШІРУ: ID бойынша жазбаны жою (POST)
app.post("/delete/:id", function(req, res) {
  const id = req.params.id;
  pool.query("DELETE FROM users WHERE id = ?", [id], function(err) {
    if (err) return console.log(err);
    res.redirect("/");
  });
});

// Серверді 3000 портында іске қосамыз
app.listen(3000, function() {
  console.log("🚀 Веб-сервер іске қосылды: http://localhost:3000");
});