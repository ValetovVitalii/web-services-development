const mysql = require("mysql2");

// 1. Байланыс параметрлері
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD || "", 
  port: 3306
});

// 2. Қосылуды бастаймыз
connection.connect(function(err) {
  if (err) {
    console.error("❌ Қосылу қатесі орын алды:");
    console.error("Қате коды:", err.code);       // Мысалы: ECONNREFUSED немесе ER_ACCESS_DENIED_ERROR
    console.error("Толық мәтіні:", err.message);
    return;
  }

  console.log("✅ MySQL серверіне байланыс сәтті орнатылды!");

  // 3. Серверге сәтті қосылғаннан кейін ғана байланысты жабамыз:
  connection.end(function(err) {
    if (err) {
      return console.error("Жабу қатесі: ", err.message);
    }
    console.log("🔒 Байланыс сәтті жабылды.");
  });
});