const mysql = require("mysql2");

// 1. Дерекқор атауынсыз (database көрсетпей) сервердің өзіне қосыламыз
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD || "", 
  port: 3306
});

// 2. Алдымен usersdb дерекқорын құрып аламыз
connection.query("CREATE DATABASE IF NOT EXISTS usersdb", function(err) {
  if (err) return console.error("Дерекқор құру қатесі:", err.message);
  console.log("✔ 'usersdb' дерекқоры дайын.");

  // Дерекқорды таңдаймыз
  connection.query("USE usersdb", function(err) {
    if (err) return console.error("Дерекқорды таңдау қатесі:", err.message);

    // 3. Кестені құрамыз
    const createTableSql = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        age INT NOT NULL
      )
    `;
    connection.query(createTableSql, function(err) {
      if (err) return console.error("Кесте құру қатесі:", err.message);
      console.log("✔ 'users' кестесі дайын.");

      // 4. Дерек қосу (INSERT)
      const insertSql = "INSERT INTO users(name, age) VALUES(?, ?)";
      const newUser = ["Tom", 29];

      connection.query(insertSql, newUser, function(err, results) {
        if (err) return console.error("Қосу қатесі:", err.message);
        console.log("✔ Жаңа деректер қосылды! Жаңа ID:", results.insertId);

        // 5. Деректерді оқу (SELECT)
        connection.query("SELECT * FROM users", function(err, results) {
          if (err) return console.error("Оқу қатесі:", err.message);

          console.log("\n✔ Кестеден алынған барлық мәліметтер (results):");
          console.log(results);

          // 6. Байланысты жабамыз
          connection.end(function() {
            console.log("\n🔒 Байланыс сәтті жабылды.");
          });
        });
      });
    });
  });
});