const express = require("express");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const app = express();

// Статикалық файлдар (index.html) public папкасынан алынады
app.use(express.static("public"));
// JSON форматты қабылдау
app.use(express.json());

// 503 қатесін тексеруге арналған ауыстырғыш (флаг)
let isMaintenanceMode = false;

// 429 қатесі үшін қарапайым сұраныс есептегіші (Rate Limiter)
const requestCounts = {};

// ====================================================================
// 1-ТАПСЫРМА: МОДЕЛЬ ҮШІН ВАЛИДАЦИЯ ТҮРЛЕРІН ҚОЛДАНУ
// ====================================================================
const userScheme = new Schema({
    name: {
        type: String,
        required: [true, "Аты міндетті түрде жазылуы керек!"],           // required
        minlength: [3, "Аты кемінде 3 әріптен тұруы керек!"],             // minlength
        maxlength: [30, "Аты 30 әріптен аспауы керек!"],                  // maxlength
        unique: true // 409 Conflict үшін: базада бірдей есім қайталанбауы керек
    },
    age: {
        type: Number,
        required: [true, "Жасы міндетті түрде көрсетілуі керек!"],
        min: [18, "Жүйеге тек 18 жасқа толғандар ғана тіркеле алады!"],  // min
        max: [100, "Жасы 100-ден аспауы керек!"]                         // max
    },
    role: {
        type: String,
        enum: {
            values: ["user", "admin"],
            message: "Рөл тек 'user' немесе 'admin' болуы керек!"         // enum
        },
        default: "user"
    }
}, { versionKey: false });

const User = mongoose.model("User", userScheme);

// ====================================================================
// 2-ТАПСЫРМА: БИЗНЕС-ҚАТЕЛЕР ЖӘНЕ API РОУТТАРЫ
// ====================================================================

// --------------------------------------------------------------------
// [503 Service Unavailable] - Сервер уақытша техникалық жөндеуде болғанда
// --------------------------------------------------------------------
app.use((req, res, next) => {
    if (isMaintenanceMode && req.path !== "/admin/maintenance") {
        return res.status(503).json({
            statusCode: 503,
            error: "Service Unavailable",
            message: "Серверде техникалық жұмыстар жүргізіліп жатыр, кейінірек қайталап көріңіз."
        });
    }
    next();
});

// --------------------------------------------------------------------
// [429 Too Many Requests] - Тым көп сұраныс (Минутына 10 сұраныстан асса)
// --------------------------------------------------------------------
app.use("/api", (req, res, next) => {
    const ip = req.ip || "local-client";
    const currentTime = Date.now();

    if (!requestCounts[ip]) {
        requestCounts[ip] = { count: 1, startTime: currentTime };
    } else {
        if (currentTime - requestCounts[ip].startTime > 60000) {
            requestCounts[ip] = { count: 1, startTime: currentTime };
        } else {
            requestCounts[ip].count++;
            if (requestCounts[ip].count > 10) {
                return res.status(429).json({
                    statusCode: 429,
                    error: "Too Many Requests",
                    message: "Сұраныс лимиті таусылды! 1 минутта 10-нан артық сұраныс жіберуге болмайды."
                });
            }
        }
    }
    next();
});

// --------------------------------------------------------------------
// GET /api/users - Барлық қолданушыларды алу
// --------------------------------------------------------------------
app.get("/api/users", async (req, res) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (err) {
        res.status(500).json({ statusCode: 500, error: "Internal Server Error", message: err.message });
    }
});

// --------------------------------------------------------------------
// GET /api/users/:id - Бір қолданушыны алу [400, 404]
// --------------------------------------------------------------------
app.get("/api/users/:id", async (req, res) => {
    const id = req.params.id;

    // 400 Bad Request: ID форматы дұрыс болмаса
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            statusCode: 400,
            error: "Bad Request",
            message: "ID форматы дұрыс емес!"
        });
    }

    try {
        const user = await User.findById(id);
        // 404 Not Found: Қолданушы базадан табылмаса
        if (!user) {
            return res.status(404).json({
                statusCode: 404,
                error: "Not Found",
                message: `ID: ${id} бойынша пайдаланушы табылмады!`
            });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ statusCode: 500, error: "Internal Server Error", message: err.message });
    }
});

// --------------------------------------------------------------------
// POST /api/users - Жаңа қолданушы қосу [400, 409, 422]
// --------------------------------------------------------------------
app.post("/api/users", async (req, res) => {
    // 400 Bad Request: Бос дерек жіберілсе
    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({
            statusCode: 400,
            error: "Bad Request",
            message: "Сұраныс денесі бос! Деректерді толтырыңыз."
        });
    }

    const { name, age } = req.body;

    try {
        // 409 Conflict: Дәл осындай есімді адам бұрыннан бар болса
        const existingUser = await User.findOne({ name });
        if (existingUser) {
            return res.status(409).json({
                statusCode: 409,
                error: "Conflict",
                message: `"${name}" есімді қолданушы тіркеліп қойған! Басқа есім жазыңыз.`
            });
        }

        const user = new User({ name, age: parseInt(age, 10) });
        await user.save();
        res.status(201).json(user);

    } catch (err) {
        // 422 Unprocessable Content: Валидация қатесі (жасы < 18, аты қысқа т.б.)
        if (err.name === "ValidationError") {
            const errorMessages = Object.values(err.errors).map(e => e.message);
            return res.status(422).json({
                statusCode: 422,
                error: "Unprocessable Content",
                message: "Валидациядан өтпеді!",
                details: errorMessages
            });
        }
        // 500 Internal Server Error
        res.status(500).json({ statusCode: 500, error: "Internal Server Error", message: err.message });
    }
});

// --------------------------------------------------------------------
// PUT /api/users - Қолданушыны өзгерту [400, 404, 422]
// --------------------------------------------------------------------
app.put("/api/users", async (req, res) => {
    if (!req.body) {
        return res.status(400).json({ statusCode: 400, error: "Bad Request", message: "Деректер бос!" });
    }

    const { id, name, age } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ statusCode: 400, error: "Bad Request", message: "ID қате!" });
    }

    try {
        const user = await User.findByIdAndUpdate(
            id,
            { name, age: parseInt(age, 10) },
            { new: true, runValidators: true } // runValidators валидацияны өзгерту кезінде де тексереді
        );

        if (!user) {
            return res.status(404).json({
                statusCode: 404,
                error: "Not Found",
                message: "Өзгертілетін пайдаланушы табылмады!"
            });
        }

        res.json(user);
    } catch (err) {
        if (err.name === "ValidationError") {
            const errorMessages = Object.values(err.errors).map(e => e.message);
            return res.status(422).json({
                statusCode: 422,
                error: "Unprocessable Content",
                message: "Валидация қатесі!",
                details: errorMessages
            });
        }
        res.status(500).json({ statusCode: 500, error: "Internal Server Error", message: err.message });
    }
});

// --------------------------------------------------------------------
// DELETE /api/users/:id - Өшіру [400, 404]
// --------------------------------------------------------------------
app.delete("/api/users/:id", async (req, res) => {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ statusCode: 400, error: "Bad Request", message: "ID форматы қате!" });
    }

    try {
        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).json({
                statusCode: 404,
                error: "Not Found",
                message: "Өшірілетін пайдаланушы табылмады!"
            });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ statusCode: 500, error: "Internal Server Error", message: err.message });
    }
});

// --------------------------------------------------------------------
// [401 Unauthorized] және [403 Forbidden] роуты
// --------------------------------------------------------------------
app.get("/api/admin/reports", (req, res) => {
    const authHeader = req.headers["authorization"];

    // 401 Unauthorized: Токен ұсынылмаса
    if (!authHeader) {
        return res.status(401).json({
            statusCode: 401,
            error: "Unauthorized",
            message: "Авторизациядан өтпегенсіз! Токен қажет."
        });
    }

    // 403 Forbidden: Токен дұрыс емес, рұқсат жоқ
    if (authHeader !== "Bearer admin-token-123") {
        return res.status(403).json({
            statusCode: 403,
            error: "Forbidden",
            message: "Рұқсат етілмеген! Сізде админ құқығы жоқ."
        });
    }

    res.json({ message: "Құпия мәліметтерге рұқсат берілді!", data: "Super Admin Reports" });
});

// --------------------------------------------------------------------
// [500 Internal Server Error] жасанды қате роуты
// --------------------------------------------------------------------
app.get("/api/crash-test", (req, res) => {
    try {
        throw new Error("Базамен байланыс үзіліп, сервер құлады!");
    } catch (err) {
        res.status(500).json({
            statusCode: 500,
            error: "Internal Server Error",
            message: "Сервердің ішкі қатесі!",
            details: err.message
        });
    }
});

// 503 режимін қосу/өшіру батырмасы
app.get("/admin/maintenance", (req, res) => {
    isMaintenanceMode = !isMaintenanceMode;
    res.json({
        message: `Техникалық үзіліс режимі: ${isMaintenanceMode ? "ҚОСЫЛДЫ (Сервер 503 қайтарады)" : "ӨШІРІЛДІ"}`
    });
});

// Базаны қосу және серверді іске қосу
async function main() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/usersdb");
        app.listen(3000, () => {
            console.log("----------------------------------------------------------------");
            console.log("Біріктірілген сервер (CRUD + Валидация + 9 Қате) іске қосылды!");
            console.log("Сайт мекенжайы: http://localhost:3000");
            console.log("----------------------------------------------------------------");
        });
    } catch (err) {
        console.error("MongoDB қосылу қатесі:", err);
    }
}

main();

process.on("SIGINT", async () => {
    await mongoose.disconnect();
    console.log("Қосымша жұмысын аяқтады.");
    process.exit();
});