const mysql = require("mysql2");

// 1. Байланыс пулын (Pool) құрамыз
const pool = mysql.createPool({
  connectionLimit: 5,    // Пулдағы ең көп байланыс саны (лимит)
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD || "",          // XAMPP-та бос
  database: "usersdb2"   // 4-тапсырмада жасалған дерекқор
}).promise();

console.log("=== БАЙЛАНЫС ПУЛЫМЕН ЖҰМЫС БАСТАЛДЫ ===");

// 2. Рет-ретімен сұраныстар жібереміз:
// 1-ҚАДАМ: Пайдаланушының жасын 1-ге өсіреміз (UPDATE)
pool.execute("UPDATE users SET age = age + 1 WHERE name = ?", ["Bob"])
  .then(([updateResult]) => {
    console.log("1. 'Bob'-тың жасы 1-ге үлкейтілді!");
    console.log(`   Өзгертілген жолдар саны: ${updateResult.affectedRows}`);

    // 2-ҚАДАМ: Жаңарған мәліметтерді дерекқордан аламыз (SELECT)
    return pool.execute("SELECT * FROM users");
  })
  .then(([rows]) => {
    console.log("\n2. Жаңартудан кейінгі кесте күйі:");
    console.table(rows);

    // 3-ҚАДАМ: Барлық сұраныстар толық орындалғаннан соң пул байланыстарын жабамыз
    return pool.end();
  })
  .then(() => {
    console.log("3. 🔒 Байланыс пулы (Pool) сәтті жабылды.");
  })
  .catch((err) => {
    console.error("❌ Пулмен жұмыс барысында қате орын алды:", err.message);
  });