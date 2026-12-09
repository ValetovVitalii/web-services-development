// seq_task3_express.js
const Sequelize = require("sequelize");
const express = require("express");

const app = express();

// Формадан келген мәліметтерді (POST request) оқу үшін парсер:
const urlencodedParser = express.urlencoded({ extended: false });

// 1. Дерекқор баптаулары
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "metanit.db",
  define: {
    timestamps: false
  }
});

// 2. Модельді сипаттау
const User = sequelize.define("user", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  age: {
    type: Sequelize.INTEGER,
    allowNull: false
  }
});

// 3. Шаблонизатор ретінде Handlebars (hbs) орнатамыз
app.set("view engine", "hbs");

// 4. Дерекқорды синхрондап, серверді 3000 портында іске қосамыз
sequelize.sync().then(() => {
  app.listen(3000, function() {
    console.log("Сервер қосылды! Браузерден мына сілтемені ашыңыз: http://localhost:3000");
  });
}).catch(err => console.log("Қате:", err));


// --- МАРШРУТТАР (ROUTES) ---

// 1. Басты бет: Барлық қолданушыларды кестеге шығару
app.get("/", function(req, res) {
  User.findAll({ raw: true }).then(data => {
    res.render("index.hbs", {
      users: data
    });
  }).catch(err => console.log(err));
});

// 2. Қосу бетін көрсету (GET)
app.get("/create", function(req, res) {
  res.render("create.hbs");
});

// 3. Жаңа қолданушыны дерекқорға сақтау (POST)
app.post("/create", urlencodedParser, function(req, res) {
  if (!req.body) return res.sendStatus(400);

  const username = req.body.name;
  const userage = req.body.age;

  User.create({ name: username, age: userage }).then(() => {
    res.redirect("/"); // Басты бетке қайта бағыттау
  }).catch(err => console.log(err));
});

// 4. Өңдеу бетін ашу (ID бойынша бір адамды тауып, формаға саламыз)
app.get("/edit/:id", function(req, res) {
  const userid = req.params.id;
  User.findAll({ where: { id: userid }, raw: true })
    .then(data => {
      res.render("edit.hbs", {
        user: data[0]
      });
    })
    .catch(err => console.log(err));
});

// 5. Өзгертілген деректерді сақтау (POST)
app.post("/edit", urlencodedParser, function(req, res) {
  if (!req.body) return res.sendStatus(400);

  const username = req.body.name;
  const userage = req.body.age;
  const userid = req.body.id;

  User.update({ name: username, age: userage }, { where: { id: userid } })
    .then(() => {
      res.redirect("/");
    })
    .catch(err => console.log(err));
});

// 6. Деректі өшіру (POST)
app.post("/delete/:id", function(req, res) {
  const userid = req.params.id;
  User.destroy({ where: { id: userid } })
    .then(() => {
      res.redirect("/");
    })
    .catch(err => console.log(err));
});