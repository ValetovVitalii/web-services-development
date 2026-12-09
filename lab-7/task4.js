// ТАПСЫРМА 4: Деректерді өшіру әдістері
const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017/";
const mongoClient = new MongoClient(url);

async function run() {
    try {
        await mongoClient.connect();
        const db = mongoClient.db("usersdb");
        const collection = db.collection("users");

        // Тексеруге ыңғайлы болу үшін алдымен бірнеше адамды қосып алайық
        await collection.insertMany([
            { name: "Bob", age: 35 },
            { name: "Alice", age: 21 },
            { name: "Tom", age: 23 },
            { name: "Tom", age: 45 }
        ]);
        console.log("Тексеру үшін тесттік деректер қосылды.\n");

        // 1. deleteOne: Бір адамды өшіру (Bob)
        console.log("================ 1. deleteOne ================");
        const resultOne = await collection.deleteOne({ name: "Bob" });
        console.log("deleteOne нәтижесі:", resultOne); // deletedCount: 1 болуы керек

        // 2. deleteMany: Аты 'Tom' болатындардың БАРЛЫҒЫН өшіру
        console.log("\n================ 2. deleteMany ================");
        const resultMany = await collection.deleteMany({ name: "Tom" });
        console.log("deleteMany нәтижесі:", resultMany); // deletedCount: 2 болуы керек

        // 3. findOneAndDelete: Өшіріп, өшкен адамның кім екенін қайтару
        console.log("\n============= 3. findOneAndDelete =============");
        const deletedUser = await collection.findOneAndDelete({ age: 21 });
        console.log("Өшірілген адам туралы ақпарат:");
        console.log(deletedUser);

        // 4. drop: Бүкіл коллекцияны өшіру (мұғалімге көрсету үшін)
        // Ескерту: drop() кестені толық жояды. 
        // Қажет болса, астындағы екі жолдың алдындағы // белгісін алып тексеруге болады:
        // const isDropped = await collection.drop();
        // console.log("Коллекция толық өшірілді ме:", isDropped);

    } catch (err) {
        console.error("Қате орын алды:", err);
    } finally {
        await mongoClient.close();
        console.log("\nБайланыс жабылды.");
    }
}

run().catch(console.error);