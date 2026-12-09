// seq_task5_one_to_one.js
const Sequelize = require("sequelize");

// 1. Дерекқормен байланыс (SQLite)
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "metanit.db",
  define: {
    timestamps: false
  },
  logging: false // Консоль таза болуы үшін
});

// 2. User (Пайдаланушы) моделі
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

// 3. Account (Аккаунт) моделі
const Account = sequelize.define("account", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  email: {
    type: Sequelize.STRING,
    allowNull: false
  }
});

// 4. «БІРДІҢ-БІРГЕ» (One-to-One) БАЙЛАНЫСЫН ОРНАТУ
// 1 Пайдаланушыда 1 ғана Аккаунт болады (User hasOne Account)
// onDelete: "cascade" — Егер пайдаланушы өшсе, оның аккаунты да бірге өшеді
User.hasOne(Account, { onDelete: "cascade" });
Account.belongsTo(User); // Кері байланыс (Account кімге тиесілі екенін білу үшін)

// Барлық операцияларды орындайтын асинхронды функция
async function testOneToOne() {
  try {
    // Кестелерді тазалап, жаңадан құрамыз
    await sequelize.sync({ force: true });
    console.log("=== КЕСТЕЛЕР СӘТТІ СИНХРОНДАЛДЫ ===\n");

    // 1. ПАЙДАЛАНУШЫ МЕН АККАУНТ ҚҰРУ ЖӘНЕ ОЛАРДЫ БАЙЛАНЫСТЫРУ (setAccount)
    console.log("--- 1. Деректерді қосу және байланыстыру (setAccount) ---");
    const user = await User.create({ name: "Tom", age: 39 });
    const account = await Account.create({ email: "tom@mimimail.com" });

    // setAccount() әдісі арқылы пайдаланушыға аккаунтты бекітеміз (SQL-дегі UPDATE)
    await user.setAccount(account);
    console.log(`Пайдаланушы (${user.name}) мен Аккаунт (${account.email}) өзара байланыстырылды!`);

    // 2. БАЙЛАНЫСҚАН ДЕРЕКТІ АЛУ (getAccount)
    console.log("\n--- 2. Басты нысан арқылы тәуелді нысанды алу (getAccount) ---");
    const foundUser = await User.findByPk(1);
    if (foundUser) {
      // getAccount() арқылы осы қолданушының жалғыз аккаунтын оқимыз:
      const userAccount = await foundUser.getAccount();
      console.log(`Табылды: Пайдаланушы = ${foundUser.name} | Оның поштасы = ${userAccount.email}`);
    }

    // 3. БАРЛЫҚ ДЕРЕКТЕРДІ БІРДЕЙ ЖҮКТЕУ (Eager Loading - include қолдану)
    console.log("\n--- 3. findAll және include көмегімен бірден байланысқан деректерді алу ---");
    const usersWithAccounts = await User.findAll({
      attributes: ["name"], // User кестесінен тек "name" бағанын аламыз
      include: [{
        model: Account,
        attributes: ["email"] // Account кестесінен тек "email" бағанын аламыз
      }]
    });

    usersWithAccounts.forEach(u => {
      console.log(`Нәтиже: ${u.name} - ${u.account.email}`);
    });

    console.log("\n=== БАРЛЫҚ ОПЕРАЦИЯ СӘТТІ АЯҚТАЛДЫ! ===");

  } catch (error) {
    console.error("Қате орын алды:", error);
  }
}

// Функцияны іске қосамыз
testOneToOne();