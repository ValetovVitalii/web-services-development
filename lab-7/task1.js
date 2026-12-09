// ТАПСЫРМА 1: MongoDB серверіне қосылу және тексеру
const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017/";
const mongoClient = new MongoClient(url);

async function run() {
    try {
        await mongoClient.connect();
        console.log("Тапсырма 1: MongoDB серверіне қосылу сәтті өтті!");

        // Серверге пинг жасау
        const db = mongoClient.db("admin");
        const result = await db.command({ ping: 1 });
        console.log("Пинг нәтижесі:", result);

        // usersdb базасын тексеру
        const usersDb = mongoClient.db("usersdb");
        const collection = usersDb.collection("users");
        const count = await collection.countDocuments();
        console.log(`users коллекциясында қазір: ${count} құжат бар.`);
    } catch (err) {
        console.error("Қате:", err);
    } finally {
        await mongoClient.close();
        console.log("Байланыс жабылды.");
    }
}

run();