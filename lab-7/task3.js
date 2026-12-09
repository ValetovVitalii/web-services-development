// ТАПСЫРМА 3: Деректерді оқу және сүзгілеу (find, findOne)
const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017/";
const mongoClient = new MongoClient(url);

async function run() {
    try {
        await mongoClient.connect();
        const db = mongoClient.db("usersdb");
        const collection = db.collection("users");

        // 1. БАРЛЫҚ деректерді базадан шығару
        console.log("================ 1. БАРЛЫҚ ПАЙДАЛАНУШЫЛАР ================");
        const allUsers = await collection.find().toArray();
        console.log(allUsers);

        // 2. СҮЗГІ: Тек аты 'Tom' болатындарды іздеу
        console.log("\n================ 2. ТЕК АТЫ 'Tom' БОЛҒАНДАР ================");
        const toms = await collection.find({ name: "Tom" }).toArray();
        console.log(toms);

        // 3. БІРНЕШЕ ШАРТ: Аты 'Tom' ЖӘНЕ жасы 28-де болғандар
        console.log("\n============ 3. АТЫ 'Tom' ЖӘНЕ ЖАСЫ 28 БОЛҒАНДАР ============");
        const tom28 = await collection.find({ name: "Tom", age: 28 }).toArray();
        console.log(tom28);

        // 4. БІР ҒАНА АДАМДЫ ТАБУ: findOne әдісі
        console.log("\n================ 4. findOne (БІР АДАМДЫ АЛУ) ================");
        const singleTom = await collection.findOne({ name: "Tom" });
        console.log(singleTom);

    } catch (err) {
        console.error("Қате орын алды:", err);
    } finally {
        await mongoClient.close();
        console.log("\nБайланыс жабылды.");
    }
}

run().catch(console.error);