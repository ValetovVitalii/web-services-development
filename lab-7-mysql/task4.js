const mysql = require("mysql2");

// 1. Серверге қосылу (дерекқорды кейін код арқылы өзіміз құрамыз)
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD || "", 
}).promise();

async function runCRUD() {
  try {
    console.log("=== 1. ДЕРЕКҚОР ЖӘНЕ КЕСТЕ ҚҰРУ ===");
    // Дерекқор құру
    await connection.query("CREATE DATABASE IF NOT EXISTS usersdb2");
    console.log("✔ 'usersdb2' дерекқоры құрылды/бар.");

    // Осы дерекқорды таңдау
    await connection.query("USE usersdb2");

    // Кесте құру
    const tableSql = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        age INT NOT NULL
      )
    `;
    await connection.query(tableSql);
    console.log("✔ 'users' кестесі дайын.");

    console.log("\n=== 2. БІРНЕШЕ ДЕРЕКТІ БІРДЕН ҚОСУ (BULK INSERT) ===");
    const usersData = [
      ["Bob", 22],
      ["Alice", 25],
      ["Kate", 28],
      ["Sam", 31]
    ];
    // Жаппай қосуда VALUES-тен кейін жалғыз ? қойылады
    const insertSql = "INSERT INTO users(name, age) VALUES ?";
    const [insertResult] = await connection.query(insertSql, [usersData]);
    console.log(`✔ Қосылған пайдаланушылар саны (affectedRows): ${insertResult.affectedRows}`);

    console.log("\n=== 3. ДЕРЕКТЕРДІ СҮЗГІЛЕП ОҚУ (SELECT WHERE) ===");
    // Мысалы: жасы 24-тен үлкендерді ғана шығару
    const selectSql = "SELECT * FROM users WHERE age > ?";
    const [filteredUsers] = await connection.query(selectSql, [24]);
    console.log("Жасы 24-тен үлкен пайдаланушылар:");
    console.table(filteredUsers); // Кесте түрінде әдемі шығарады

    console.log("\n=== 4. ДЕРЕКТІ ЖАҢАРТУ (UPDATE) ===");
    // Bob-тың жасын 22-ден 23-ке ауыстырамыз
    const updateSql = "UPDATE users SET age = ? WHERE name = ?";
    const [updateResult] = await connection.query(updateSql, [23, "Bob"]);
    console.log(`✔ Жаңартылған жолдар саны: ${updateResult.affectedRows}`);

    console.log("\n=== 5. ДЕРЕКТІ ЖОЮ (DELETE) ===");
    // Аты Sam деген пайдаланушыны өшіреміз
    const deleteSql = "DELETE FROM users WHERE name = ?";
    const [deleteResult] = await connection.query(deleteSql, ["Sam"]);
    console.log(`✔ Өшірілген жолдар саны: ${deleteResult.affectedRows}`);

    console.log("\n=== 6. ҚОРЫТЫНДЫ ДЕРЕКТЕР (SELECT ALL) ===");
    const [allUsers] = await connection.query("SELECT * FROM users");
    console.log("Кестедегі соңғы қалған барлық жазбалар:");
    console.table(allUsers);

  } catch (err) {
    console.error("❌ Қате орын алды:", err.message);
  } finally {
    // Жұмыс аяқталған соң байланысты жабамыз
    await connection.end();
    console.log("\n🔒 Байланыс сәтті жабылды.");
  }
}

// Функцияны іске қосамыз
runCRUD();