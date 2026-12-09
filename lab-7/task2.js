// ТАПСЫРМА 2: Дерекқорға жазбалар қосу (insertOne және insertMany)
const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017/";
const mongoClient = new MongoClient(url);

// Қосылатын мәліметтер
const singleUser = { name: "Tom", age: 28 };
const multipleUsers = [
    { name: "Bob", age: 35 },
    { name: "Alice", age: 21 },
    { name: "John", age: 40 }
];

async function run() {
    try {
        await mongoClient.connect();
        const db = mongoClient.db("usersdb");
        const collection = db.collection("users");

        // 1. Бір құжатты қосу (insertOne)
        const resultOne = await collection.insertOne(singleUser);
        console.log("1 адам қосылды. Оның ID-і:", resultOne.insertedId);

        // 2. Бірнеше құжатты бірден қосу (insertMany)
        const resultMany = await collection.insertMany(multipleUsers);
        console.log("Бірнеше адам қосылды. Саны:", resultMany.insertedCount);
        console.log("Олардың ID-лері:", resultMany.insertedIds);

        // Жалпы санын көру
        const total = await collection.countDocuments();
        console.log(`Базадағы барлық адам саны: ${total}`);

    } catch (err) {
        console.error("Қате:", err);
    } finally {
        await mongoClient.close();
        console.log("Байланыс жабылды.");
    }
}

run();