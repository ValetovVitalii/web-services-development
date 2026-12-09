// ТАПСЫРМА 8: Mongoose көмегімен толық CRUD (Create, Read, Update, Delete)
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userScheme = new Schema({
    name: String,
    age: Number
}, { versionKey: false });

const User = mongoose.model("User", userScheme);

async function main() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/usersdb");
        console.log("MongoDB-ге сәтті қосылдық!\n");

        // ---------------- 1. CREATE (Деректерді қосу) ----------------
        console.log("================ 1. CREATE ================");
        // User.create арқылы бірден базаға сақтау
        const createdUser = await User.create({ name: "Sam", age: 28 });
        console.log("User.create арқылы жаңа адам қосылды:", createdUser);

        // Тексеру үшін тағы бірнеше адам қосып алайық
        await User.create([
            { name: "Tom", age: 34 },
            { name: "Bill", age: 41 }
        ]);

        // ---------------- 2. READ (Деректерді оқу/іздеу) ----------------
        console.log("\n================ 2. READ ================");
        // Барлық адамдарды табу
        const allUsers = await User.find({});
        console.log(`Барлық пайдаланушылар саны: ${allUsers.length}`);

        // Біреуін аты бойынша табу
        const bill = await User.findOne({ name: "Bill" });
        console.log("Аты 'Bill' болған адам:", bill);

        // ID бойынша табу (findById)
        const userById = await User.findById(createdUser._id);
        console.log("ID бойынша табылған адам:", userById);

        // ---------------- 3. UPDATE (Деректерді өзгерту) ----------------
        console.log("\n================ 3. UPDATE ================");
        // updateOne: Tom-ның атын "Tom Smith" деп өзгерту
        const updateResult = await User.updateOne({ name: "Tom" }, { name: "Tom Smith" });
        console.log("updateOne нәтижесі (modifiedCount):", updateResult.modifiedCount);

        // findByIdAndUpdate: ID бойынша тауып, жасын 30-ға өзгерту
        // { new: true } арқылы жаңарған күйін бірден қайтарып аламыз
        const updatedSam = await User.findByIdAndUpdate(
            createdUser._id, 
            { age: 30 }, 
            { new: true }
        );
        console.log("Жаңарған Sam (findByIdAndUpdate):", updatedSam);

        // ---------------- 4. DELETE (Деректерді өшіру) ----------------
        console.log("\n================ 4. DELETE ================");
        // deleteOne: Бір адамды өшіру
        const deleteResult = await User.deleteOne({ name: "Bill" });
        console.log("deleteOne нәтижесі (deletedCount):", deleteResult.deletedCount);

        // findByIdAndDelete: Sam-ды ID арқылы өшіріп, кім өшкенін экранға шығару
        const deletedUser = await User.findByIdAndDelete(createdUser._id);
        console.log("ID арқылы өшірілген қолданушы:", deletedUser);

    } catch (err) {
        console.error("Қате орын алды:", err);
    } finally {
        await mongoose.disconnect();
        console.log("\nБазамен байланыс жабылды.");
    }
}

main().catch(console.log);