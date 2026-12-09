// seq_task1_models.js
// 1. Sequelize кітапханасын қосамыз
const Sequelize = require("sequelize");

// 2. Дерекқормен байланыс орнатамыз (SQLite қолданамыз, файл аты: metanit.db)
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "metanit.db",
  define: {
    // Егер createdAt және updatedAt өрістері қажет болмаса:
    timestamps: false
  }
});

// 3. User (Пайдаланушы) моделін анықтаймыз
// Sequelize автоматты түрде бұл модель үшін "users" кестесін жасайды (көпше түрде)
const User = sequelize.define("user", {
  id: {
    type: Sequelize.INTEGER,      // Сан түріндегі мән (INTEGER)
    autoIncrement: true,          // Әр жаңа мәлімет қосқан сайын 1-ге автоматты артады
    primaryKey: true,             // Бұл өріс — Негізгі кілт (Primary Key)
    allowNull: false              // Бос (NULL) болмауы шарт
  },
  name: {
    type: Sequelize.STRING,       // Мәтін түріндегі мән (VARCHAR 255)
    allowNull: false              // Аты міндетті түрде жазылуы керек
  },
  age: {
    type: Sequelize.INTEGER,      // Сан түріндегі мән
    allowNull: false              // Жасы міндетті түрде жазылуы керек
  }
});

// 4. Дерекқорды модельмен синхрондау (кестені жасау)
// { force: true } — егер кесте бұрыннан бар болса, өшіріп жаңадан жасайды
sequelize.sync({ force: true })
  .then(() => {
    console.log("-----------------------------------------------");
    console.log("Кесте сәтті синхрондалды және 'users' құрылды!");
    console.log("-----------------------------------------------");
  })
  .catch(err => {
    console.error("Синхрондау кезінде қате орын алды:", err);
  });