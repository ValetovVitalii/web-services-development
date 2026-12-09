// ТАПСЫРМА 7: Mongoose Схемасы (Әдепкі мәндер, Валидация және versionKey)
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// 1. ВАЛИДАЦИЯСЫ БАР СХЕМА ҚҰРУ
// versionKey: false арқылы __v өрісін өшіреміз
const userScheme = new Schema({
    name: {
        type: String,
        default: "NoName",    // Әдепкі мәні
        required: true,       // Толтыру міндетті
        minlength: 3,         // Ең аз дегенде 3 әріп
        maxlength: 20
    },
    age: {
        type: Number,
        default: 18,          // Әдепкі мәні
        required: true,
        min: 1,               // Ең кіші жас
        max: 100              // Ең үлкен жас
    }
}, { versionKey: false });

const User = mongoose.model("User", userScheme);

async function main() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/usersdb");
        console.log("MongoDB-ге қосылдық!\n");

        // 1-ТЕСТ: ӘДЕПКІ МӘНДЕРДІ ТЕКСЕРУ
        console.log("============= 1. ӘДЕПКІ МӘНДЕРДІ ТЕКСЕРУ =============");
        const userDefault = new User(); // Ешқандай мәлімет бермедік
        console.log("Ештеңе жазылмаған адам (default іске қосылды):", userDefault);

        // 2-ТЕСТ: ҚАТЕ ДЕРЕКТІ ТЕКСЕРУ (Валидация қате шығаруы керек)
        console.log("\n============= 2. ҚАТЕ ДЕРЕКТІ ТЕКСЕРУ =============");
        // Аты "Li" (3 әріптен аз), ал жасы жоқ:
        const invalidUser = new User({ name: "Li" });
        try {
            await invalidUser.save();
        } catch (validationError) {
            console.log(" Валидация қатені ұстап алды (базаға сақталмады):");
            console.log(validationError.message);
        }

        // 3-ТЕСТ: ДҰРЫС ДЕРЕКТІ САҚТАУ
        console.log("\n============= 3. ДҰРЫС ДЕРЕКТІ САҚТАУ =============");
        const validUser = new User({ name: "Marat", age: 25 });
        await validUser.save();
        console.log(" Дұрыс мәлімет базаға сақталды (байқасаңыз, __v өрісі жоқ):");
        console.log(validUser);

    } catch (err) {
        console.error("Жалпы жүйелік қате:", err);
    } finally {
        await mongoose.disconnect();
        console.log("\nБайланыс тоқтатылды.");
    }
}

main().catch(console.log);