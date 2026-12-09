// seq_task4_relations.js
const Sequelize = require("sequelize");

// 1. Дерекқормен байланыс
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "metanit.db",
  define: {
    timestamps: false
  },
  logging: false // Консоль таза болуы үшін артық SQL сұраныстарды жасырамыз
});

// 2. Company (Компания) моделі - Басты кесте
const Company = sequelize.define("company", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: Sequelize.STRING,
    allowNull: false
  }
});

// 3. User (Қызметкер) моделі - Тәуелді кесте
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

// 4. БАЙЛАНЫС ОРНАТУ (1 компания - көп қызметкер)
// onDelete: "cascade" — Егер компания өшсе, оған қарасты қызметкерлер де бірге өшеді
Company.hasMany(User, { onDelete: "cascade" });

// Байланысты тексеру және операцияларды ретімен орындау
async function testRelations() {
  try {
    // Кестелерді қайта тазалап құрамыз
    await sequelize.sync({ force: true });
    console.log("=== КЕСТЕЛЕР СӘТТІ ҚҰРЫЛДЫ ЖӘНЕ БАЙЛАНЫСТЫРЫЛДЫ ===\n");

    // 1-ӘДІС: Компанияны құрып, оның ID-ін қызметкерге қолмен беру
    console.log("--- 1. Компания құру және оған қызметкерлер қосу (companyId арқылы) ---");
    const msCompany = await Company.create({ name: "Microsoft" });
    console.log(`Компания құрылды: ID = ${msCompany.id}, Name = ${msCompany.name}`);

    // Қызметкерлер қосу (companyId өрісі автоматты түрде пайда болады):
    await User.create({ name: "Tom", age: 39, companyId: msCompany.id });
    await User.create({ name: "Alice", age: 36, companyId: msCompany.id });
    console.log("Tom және Alice компанияға қосылды.");

    // 2-ӘДІС: Қызметкерді тікелей Компания нысаны арқылы қосу (createUser әдісі)
    console.log("\n--- 2. Тікелей компания арқылы қызметкер қосу (createUser әдісі) ---");
    // Мұнда companyId-ді көрсетудің қажеті жоқ, Sequelize оны өзі байлайды:
    await msCompany.createUser({ name: "Bob", age: 43 });
    console.log("Bob createUser() әдісі арқылы компанияға сәтті қосылды.");

    // 3. БАЙЛАНЫСҚАН ДЕРЕКТЕРДІ АЛУ (getUsers әдісі арқылы)
    console.log("\n--- 3. Компанияның барлық қызметкерлерін шығару (getUsers) ---");
    const users = await msCompany.getUsers();

    console.log(`\n"${msCompany.name}" компаниясының қызметкерлер тізімі:`);
    for (let u of users) {
      console.log(`- Қызметкер: ${u.name} | Жасы: ${u.age} | Компания: ${msCompany.name}`);
    }

    console.log("\n=== БАРЛЫҚ ОПЕРАЦИЯ СӘТТІ АЯҚТАЛДЫ! ===");

  } catch (error) {
    console.error("Қате орын алды:", error);
  }
}

// Бағдарламаны іске қосамыз
testRelations();