// ТАПСЫРМА 6: Mongoose-пен танысу (Схема, Модель және Сақтау)
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// 1. СХЕМА (Құрылымды анықтаймыз)
const userScheme = new Schema({
    name: String,
    age: Number
});

// 2. МОДЕЛЬ (Схема негізінде 'User' моделін құрамыз)
// Mongoose базадан 'users' деген коллекцияны автоматты түрде өзі табады немесе жасайды
const User = mongoose.model("User", userScheme);

// 3. ОБЪЕКТ ҚҰРУ (Жаңа адамды сипаттаймыз)
const user = new User({ 
    name: "Bill", 
    age: 41 
});

async function main() {
    try {
        // Базаға қосыламыз
        await mongoose.connect("mongodb://127.0.0.1:27017/usersdb");
        console.log("Mongoose арқылы базаға қосылдық!");

        // save() әдісі арқылы дерекқорға сақтаймыз
        await user.save();
        console.log("-----------------------------------------");
        console.log("Жаңа қолданушы сәтті сақталды:");
        console.log(user);
        console.log("-----------------------------------------");

    } catch (err) {
        console.log("Қате орын алды:", err);
    } finally {
        // Базамен байланысты үземіз
        await mongoose.disconnect();
        console.log("Mongoose байланысы жабылды.");
    }
}

// Бағдарламаны іске қосамыз
main().catch(console.log);