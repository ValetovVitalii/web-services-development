const mysql = require("mysql2");

// 1. .promise() әдісін шақыру арқылы промистік байланыс нысанын жасаймыз
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD || "",         
  database: "usersdb"
}).promise();

// Кесте бар болуын қамтамасыз ететін сұраныс
const createTableSql = `
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INT NOT NULL
  )
`;

// 2. Сұраныстар тізбегі (Promise chain)
connection.query(createTableSql)
  .then(() => {
    console.log("1. 'users' кестесі дайын.");

    // Дерек қосу (INSERT)
    const insertSql = "INSERT INTO users (name, age) VALUES (?, ?)";
    const newUser = ["Stan", 19];
    return connection.query(insertSql, newUser);
  })
  .then(([resultHeader]) => {
    // INSERT нәтижесі - ResultSetHeader нысаны
    console.log("2. Дерек сәтті қосылды!");
    console.log("   Қосылған жол саны (affectedRows):", resultHeader.affectedRows);
    console.log("   Жаңа жазбаның ID нөмірі (insertId):", resultHeader.insertId);

    // Деректерді оқу (SELECT)
    return connection.query("SELECT * FROM users");
  })
  .then(([rows, fields]) => {
    // SELECT нәтижесі [rows, fields] массиві арқылы ашылады
    console.log("\n3. Кестедегі барлық деректер (rows):");
    console.log(rows);
  })
  .catch((err) => {
    // Кез келген кезеңде қате шықса, осы catch блогы ұстап алады
    console.error("❌ Қате орын алды:", err.message);
  })
  .finally(() => {
    // Сәтті болса да, қате болса да ең соңында байланысты жабамыз
    connection.end();
    console.log("\n🔒 Байланыс сәтті жабылды.");
  });