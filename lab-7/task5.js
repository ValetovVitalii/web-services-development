// ТАПСЫРМА 5: Деректерді жаңарту әдістері ($set, findOneAndUpdate, updateOne, updateMany)
const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017/";
const mongoClient = new MongoClient(url);

async function run() {
    try {
        await mongoClient.connect();
        const db = mongoClient.db("usersdb");
        const collection = db.collection("users");

        // Тексеру үшін бастапқы адамдарды қосып алайық
        await collection.insertMany([
            { name: "Bob", age: 34 },
            { name: "Alice", age: 21 },
            { name: "Tom", age: 45 }
        ]);
        console.log("Бастапқы тесттік деректер базаға қосылды.\n");

        // 1. findOneAndUpdate (Жаңа күйін алу: returnDocument: "after")
        console.log("====== 1. findOneAndUpdate (Жаңа нұсқасын экранға шығару) ======");
        const updatedAlice = await collection.findOneAndUpdate(
            { name: "Alice" },
            { $set: { age: 25 } },              // Alice-тің жасын 21-ден 25-ке өзгерттік
            { returnDocument: "after" }        // Өзгергеннен кейінгі жаңа күйін қайтару
        );
        console.log("Жаңарған Alice:");
        console.log(updatedAlice);

        // 2. updateOne: Тек бір адамның аты мен жасын жаңарту
        console.log("\n================ 2. updateOne ================");
        const resultOne = await collection.updateOne(
            { name: "Tom" },
            { $set: { name: "Tom Junior", age: 33 } }
        );
        console.log("updateOne нәтижесі:");
        console.log(resultOne); // modifiedCount: 1 болуы керек

        // 3. updateMany: Бірден бірнеше құжатты өзгерту
        console.log("\n================ 3. updateMany ================");
        const resultMany = await collection.updateMany(
            { age: { $gt: 30 } },              // Жасы 30-дан асқандардың бәріне
            { $set: { status: "Senior" } }     // Жаңа "status" өрісін қосып, оған "Senior" деп жазу
        );
        console.log("updateMany нәтижесі:");
        console.log(resultMany); // неше құжат өзгергені (modifiedCount) шығады

    } catch (err) {
        console.error("Қате орын алды:", err);
    } finally {
        await mongoClient.close();
        console.log("\nБайланыс жабылды.");
    }
}

run().catch(console.error);