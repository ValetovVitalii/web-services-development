const mongoose = require("mongoose");
const express = require("express");
const Schema = mongoose.Schema;

const app = express();

// Статикалық файлдар (index.html) public папкасынан алынады
app.use(express.static("public"));
// JSON деректерін оқу үшін
app.use(express.json());

// Mongoose Схемасы мен Моделі
const userScheme = new Schema({
    name: String, 
    age: Number
}, { versionKey: false });

const User = mongoose.model("User", userScheme);

// Сервер мен базаны қосу
async function main() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/usersdb");
        app.listen(3000, () => {
            console.log("-------------------------------------------------------");
            console.log("Mongoose + Express сервері іске қосылды!");
            console.log("Браузерден ашыңыз: http://localhost:3000");
            console.log("-------------------------------------------------------");
        });
    } catch(err) {
        return console.log("Қосылу қатесі:", err);
    }
}

// 1. БАРЛЫҚ пайдаланушыларды алу (GET)
app.get("/api/users", async (req, res) => {
    try {
        const users = await User.find({});
        res.send(users);
    } catch (err) {
        console.log(err);
        res.sendStatus(500);
    }
});

// 2. БІР пайдаланушыны ID арқылы алу (GET)
app.get("/api/users/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const user = await User.findById(id);
        if (user) res.send(user);
        else res.sendStatus(404);
    } catch (err) {
        console.log(err);
        res.sendStatus(500);
    }
});

// 3. ЖАҢА пайдаланушы қосу (POST)
app.post("/api/users", async (req, res) => {
    if (!req.body) return res.sendStatus(400);

    const userName = req.body.name;
    const userAge = req.body.age;
    const user = new User({ name: userName, age: userAge });

    try {
        await user.save();
        res.send(user);
    } catch (err) {
        console.log(err);
        res.sendStatus(500);
    }
});

// 4. Пайдаланушыны ӨШІРУ (DELETE)
app.delete("/api/users/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const user = await User.findByIdAndDelete(id);
        if (user) res.send(user);
        else res.sendStatus(404);
    } catch (err) {
        console.log(err);
        res.sendStatus(500);
    }
});

// 5. Пайдаланушыны ӨЗГЕРТУ (PUT)
app.put("/api/users", async (req, res) => {
    if (!req.body) return res.sendStatus(400);

    const id = req.body.id;
    const userName = req.body.name;
    const userAge = req.body.age;
    const newUser = { age: userAge, name: userName };

    try {
        // new: true жаңарған деректі бірден қайтару үшін қажет
        const user = await User.findByIdAndUpdate(id, newUser, { new: true });
        if (user) res.send(user);
        else res.sendStatus(404);
    } catch (err) {
        console.log(err);
        res.sendStatus(500);
    }
});

// Бағдарламаны жүргізу
main();

// Ctrl + C басылғанда база байланысын дұрыс жабу
process.on("SIGINT", async () => {
    await mongoose.disconnect();
    console.log("Қосымша өз жұмысын аяқтады.");
    process.exit();
});