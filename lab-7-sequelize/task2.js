// seq_task2_crud.js
const Sequelize = require("sequelize");

// 1. Дерекқорға қосылу
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "metanit.db",
  define: {
    timestamps: false
  },
  // Терминалға артық SQL сұраныстар шығып кетпес үшін logging-ті сөндіріп қоямыз (қажет болса true етуге болады)
  logging: false 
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

// Барлық операцияларды рет-ретімен орындайтын негізгі функция
async function runOperations() {
  try {
    // Дерекқор кестесін тазалап, жаңадан дайындаймыз
    await sequelize.sync({ force: true });
    console.log("=== ДЕРЕКҚОР СӘТТІ ДАЙЫНДАЛДЫ ===\n");

    // 1. ДЕРЕКТЕРДІ ҚОСУ (User.create)
    console.log("--- 1. Деректерді қосу ---");
    const tom = await User.create({ name: "Tom", age: 35 });
    console.log("Қосылды (Tom):", { id: tom.id, name: tom.name, age: tom.age });

    const bob = await User.create({ name: "Bob", age: 31 });
    console.log("Қосылды (Bob):", { id: bob.id, name: bob.name, age: bob.age });

    // 2. БАРЛЫҚ ДЕРЕКТЕРДІ АЛУ (User.findAll)
    // raw: true — артық жүйелік ақпаратсыз таза массив алу үшін керек
    console.log("\n--- 2. Барлық пайдаланушыларды алу (findAll) ---");
    const allUsers = await User.findAll({ raw: true });
    console.log("Барлық пайдаланушылар тізімі:", allUsers);

    // 3. СҮЗГІЛЕУ (where шарты арқылы)
    console.log("\n--- 3. Сүзгілеу (Аты 'Tom' болатындарды іздеу) ---");
    const filteredUsers = await User.findAll({ where: { name: "Tom" }, raw: true });
    console.log("Табылған пайдаланушы:", filteredUsers);

    // 4. БІР ҒАНА ОБЪЕКТІНІ АЛУ (findByPk және findOne)
    console.log("\n--- 4. Бір нысанды алу ---");
    // ID (первичный ключ) арқылы табу:
    const userById = await User.findByPk(2);
    if (userById) {
      console.log(`ID=2 бойынша табылды: Аты=${userById.name}, Жасы=${userById.age}`);
    }

    // findOne арқылы нақты критериймен іздеу:
    const singleUser = await User.findOne({ where: { name: "Tom" } });
    if (singleUser) {
      console.log(`findOne арқылы табылды: Аты=${singleUser.name}, Жасы=${singleUser.age}`);
    }

    // 5. ДЕРЕКТІ ЖАҢАРТУ (User.update)
    console.log("\n--- 5. Деректерді жаңарту (Bob-тың жасын 36-ға ауыстыру) ---");
    await User.update({ age: 36 }, { where: { name: "Bob" } });
    const updatedBob = await User.findOne({ where: { name: "Bob" }, raw: true });
    console.log("Жаңартылған Bob-тың деректері:", updatedBob);

    // 6. ДЕРЕКТІ ӨШІРУ (User.destroy)
    console.log("\n--- 6. Деректі өшіру (Bob-ты өшіру) ---");
    await User.destroy({ where: { name: "Bob" } });
    const checkUsers = await User.findAll({ raw: true });
    console.log("Bob өшірілгеннен кейінгі қалған деректер:", checkUsers);

    console.log("\n=== БАРЛЫҚ ОПЕРАЦИЯ СӘТТІ АЯҚТАЛДЫ! ===");

  } catch (error) {
    console.error("Қате пайда болды:", error);
  }
}

// Функцияны іске қосамыз
runOperations();