// seq_task6_many_to_many.js
const Sequelize = require("sequelize");

// 1. Дерекқормен байланыс (SQLite)
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "metanit.db",
  define: {
    timestamps: false
  },
  logging: false // Терминал таза болуы үшін
});

// 2. Студенттер моделі (Student)
const Student = sequelize.define("student", {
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

// 3. Курстар моделі (Course)
const Course = sequelize.define("course", {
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

// 4. Аралық модель (Enrolment) — студенттің бағасы осында сақталады
const Enrolment = sequelize.define("enrolment", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  grade: {
    type: Sequelize.INTEGER, // Студенттің курстағы бағасы
    allowNull: false
  }
});

// 5. «КӨПТІҢ-КӨПКЕ» (Many-to-Many) БАЙЛАНЫСЫН ОРНАТУ
// through: Enrolment — екі кестені Enrolment аралық кестесі арқылы байланыстыру
Student.belongsToMany(Course, { through: Enrolment });
Course.belongsToMany(Student, { through: Enrolment });

// Барлық операцияларды ретімен орындайтын асинхронды функция
async function testManyToMany() {
  try {
    // Кестелерді тазалап құру
    await sequelize.sync({ force: true });
    console.log("=== КЕСТЕЛЕР ЖӘНЕ АРАЛЫҚ КЕСТЕ СӘТТІ ҚҰРЫЛДЫ ===\n");

    // 1. БАЗАҒА КУРСТАР МЕН СТУДЕНТТЕРДІ ҚОСУ
    console.log("--- 1. Курстар мен студенттерді қосу ---");
    const js = await Course.create({ name: "JavaScript" });
    const ts = await Course.create({ name: "TypeScript" });
    const node = await Course.create({ name: "Node.js" });

    const tom = await Student.create({ name: "Tom" });
    const bob = await Student.create({ name: "Bob" });
    console.log("Курстар мен студенттер базаға қосылды.");

    // 2. СТУДЕНТТІ КУРСТАРҒА ТІРКЕУ ЖӘНЕ БАҒА ҚОЮ (addCourse)
    console.log("\n--- 2. Студентті (Tom) курстарға тіркеу және баға қою ---");
    // Tom-ға JavaScript курсын қосып, 95 деген баға береміз:
    await tom.addCourse(js, { through: { grade: 95 } });
    // Tom-ға Node.js курсын қосып, 88 деген баға береміз:
    await tom.addCourse(node, { through: { grade: 88 } });
    console.log("Tom JavaScript (95) және Node.js (88) курстарына тіркелді.");

    // 3. БАЙЛАНЫСҚАН ДЕРЕКТЕРДІ ШЫҒАРУ (getCourses)
    console.log("\n--- 3. Tom-ның оқитын барлық курстары мен бағаларын көру ---");
    let tomCourses = await tom.getCourses();
    tomCourses.forEach(course => {
      // course.enrolment.grade — аралық кестедегі бағаны оқу:
      console.log(`Курс: ${course.name} | Бағасы: ${course.enrolment.grade}`);
    });

    // 4. БАЙЛАНЫСТЫ ӨШІРУ (Студентті бір курстан шығарып тастау)
    console.log("\n--- 4. Tom-ның 'JavaScript' курсын өшіру ---");
    for (let course of tomCourses) {
      if (course.name === "JavaScript") {
        // Аралық кестедегі сәйкес жазбаны өшіреміз:
        await course.enrolment.destroy();
        console.log("JavaScript курсынан жазба сәтті өшірілді.");
      }
    }

    // 5. ӨШІРІЛГЕННЕН КЕЙІНГІ ТЕКСЕРУ
    console.log("\n--- 5. Өшірілгеннен кейінгі Tom-ның курстары: ---");
    tomCourses = await tom.getCourses();
    tomCourses.forEach(course => {
      console.log(`Қалған курс: ${course.name} | Бағасы: ${course.enrolment.grade}`);
    });

    console.log("\n=== БАРЛЫҚ ОПЕРАЦИЯ СӘТТІ АЯҚТАЛДЫ! ===");

  } catch (error) {
    console.error("Қате орын алды:", error);
  }
}

// Бағдарламаны іске қосамыз
testManyToMany();