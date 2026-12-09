# Library Service API (СӨЖ №2)

> Бұл жоба [`web-services-development`](../README.md) репозиторийінің `srs-2` қалтасында орналасқан. Барлық командалар осы қалтадан орындалады.

Кітапхана ақпараттық жүйесінің қауіпсіз REST API веб-қызметі. Бұл жоба СӨЖ №1 жобасының жалғасы: аутентификация (JWT), рөлдерге негізделген қолжетімділік (RBAC), сыртқы API интеграциясы (Open Library), Swagger құжаттамасы, Postman тестілері және Render-ге жариялау қосылған.

- **Жарияланған қызмет:** https://web-services-development.onrender.com
- **Swagger құжаттамасы:** https://web-services-development.onrender.com/api-docs
- **Postman Collection:** [`postman/library-service.postman_collection.json`](postman/library-service.postman_collection.json)

> URL Render-де берілген нақты мекенжайға сәйкес болуы керек.

## Технологиялар

- Node.js 20+, Express 5
- SQLite (`better-sqlite3`)
- JWT (`jsonwebtoken`), құпия сөзді хэштеу (`bcryptjs`)
- Swagger UI (`swagger-ui-express`, OpenAPI 3.0)
- EJS (кітапхананың ашық веб-беттері)
- Сыртқы API: Open Library (кілт қажет емес)

## Мүмкіндіктер

- Тіркеу және кіру (`/auth/register`, `/auth/login`), JWT токені 1 сағатқа жарамды
- Тіркелгенде оқырман жазбасы мен оқырман билеті (`LIB-0001` форматы) автоматты жасалады
- Екі рөл: `admin` (кітапханашы) және `user` (оқырман)
- Рұқсат жоқ болса 403, токен жоқ не жарамсыз болса 401
- Open Library арқылы кітап іздеу, сервис қолжетімсіз болса 502, уақыт асса 504
- Интерактивті құжаттама `/api-docs` адресінде, JWT авторизациясымен

## Рөлдер және қолжетімділік

| Endpoint | Кім |
|---|---|
| `POST /auth/register`, `POST /auth/login` | барлығы |
| `GET /auth/me` | аутентификацияланған пайдаланушы |
| `GET /api/books`, `GET /api/books/:id`, `GET /api/authors`, `GET /api/authors/:id` | барлығы |
| `POST/PUT/DELETE /api/books`, `/api/authors` | admin |
| `GET /api/readers`, `POST /api/readers`, `DELETE /api/readers/:id` | admin |
| `GET/PUT /api/readers/:id` | admin немесе өз жазбасы |
| `GET /api/borrowings` | admin: барлығы, user: тек өзінікі |
| `GET /api/borrowings/:id`, `PUT /api/borrowings/:id/return` | admin немесе иесі |
| `POST /api/borrowings` | admin: кез келген оқырман үшін, user: тек өзі үшін |
| `GET /api/users`, `PATCH /api/users/:id/role` | admin |
| `GET /api/external/books/search?q=...` | аутентификацияланған пайдаланушы |
| `GET /api/admin/test-error` | admin (500 қатесін тексеру үшін) |
| `/api-docs`, `/api/health` | барлығы |

Тіркелген пайдаланушының рөлі әрдайым `user` болады, клиент жіберген `role` өрісі елеусіз қалады. Admin `.env` айнымалылары арқылы жасалады. Рөлді тек admin өзгерте алады.

## Орнату және іске қосу

```bash
git clone https://github.com/ValetovVitalii/web-services-development.git
cd web-services-development/srs-2
npm install
```

`.env.example` файлын `.env` деп көшіріп, мәндерін толтырыңыз:

```bash
cp .env.example .env
```

| Айнымалы | Сипаттама |
|---|---|
| `PORT` | Сервер порты (әдепкі 3000) |
| `JWT_SECRET` | JWT қолтаңбасына арналған құпия кілт (кездейсоқ ұзын жол) |
| `JWT_EXPIRES_IN` | Токен мерзімі (мысалы, `1h`) |
| `ADMIN_EMAIL` | Бастапқы admin email-і |
| `ADMIN_PASSWORD` | Бастапқы admin құпия сөзі |
| `OPENLIBRARY_BASE_URL` | Open Library мекенжайы (`https://openlibrary.org`) |

Құпия кілтті жасау үшін:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Серверді іске қосу:

```bash
npm start        # өндіріс режимі
npm run dev      # nodemon арқылы әзірлеу режимі
npm run seed     # деректерді қолмен салу (міндетті емес)
```

Сервер іске қосылғанда база схемасы, бастапқы деректер (3 автор, 4 кітап, 2 оқырман, 1 беру жазбасы) және admin аккаунты автоматты жасалады. Деректер бар болса, қайталанбайды.

Іске қосылғаннан кейін:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api-docs`
- Кітапхана беті: `http://localhost:3000`

## Swagger-де JWT қолдану

1. `POST /auth/login` арқылы токен алыңыз.
2. Беттің жоғарғы оң жағындағы **Authorize** батырмасын басыңыз.
3. Токенді енгізіңіз (`Bearer` сөзінсіз, тек токен) және **Authorize** басыңыз.
4. Қорғалған endpoint-терді **Try it out** арқылы сынаңыз.

## Тестілеу (Postman)

1. Postman-ға `postman/library-service.postman_collection.json` файлын импорттаңыз.
2. `baseUrl` айнымалысын тексеріңіз (`http://localhost:3000` немесе Render URL-і). Жарияланған қызмет үшін `adminPassword` айнымалысын Render-дегі `ADMIN_PASSWORD` мәніне ауыстырыңыз.
3. **Collection Runner** арқылы бүкіл коллекцияны жоғарыдан төмен іске қосыңыз.

Коллекция аутентификация, авторизация (admin және user), иелік, сыртқы API және қателер (401, 403, 404, 500) сценарийлерін тексереді. Токендер `Login` сұраныстарынан кейін айнымалыларға өздігінен сақталады.

`[қолмен]` деп белгіленген сұранысты (сыртқы сервис қолжетімсіз) Runner-де өшіріп қойыңыз. Оны тексеру үшін `.env` ішінде `OPENLIBRARY_BASE_URL=http://localhost:9999` қойып, серверді қайта іске қосыңыз (502 күтіледі).

## HTTP статус кодтары

| Код | Мағынасы |
|---|---|
| 200, 201 | Сәтті орындалды, ресурс жасалды |
| 400 | Валидация қатесі |
| 401 | Токен жоқ, жарамсыз немесе мерзімі өткен; қате email не құпия сөз |
| 403 | Рұқсат жоқ (рөл жетпейді немесе басқа біреудің ресурсы) |
| 404 | Ресурс не маршрут табылмады |
| 409 | Қайталанған мән (email, ISBN) немесе бизнес-ереже бұзылды |
| 500 | Сервер қатесі (ішкі мәтін клиентке берілмейді) |
| 502, 504 | Сыртқы сервис қолжетімсіз не уақытында жауап бермеді |

## Render-ге жариялау

1. Жобаны GitHub репозиторийіне жүктеңіз.
2. Render-де **New + → Web Service** таңдап, репозиторийді қосыңыз. Жоба репозиторийдің `srs-2` қалтасында тұрғандықтан, **Root Directory** өрісіне `srs-2` деп жазыңыз.
3. Параметрлер: Runtime `Node`, Build Command `npm install`, Start Command `npm start`, Instance Type `Free`.
4. **Environment Variables** бөлімінде `JWT_SECRET`, `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `OPENLIBRARY_BASE_URL` айнымалыларын қосыңыз. Құпия мәндер репозиторийге түспейді.

### Render-дің тегін тарифінің шектеулері

- **Файл жүйесі тұрақты емес.** SQLite файлы (`library.db`) қызмет қайта іске қосылғанда не қайта жарияланғанда өшеді. Сондықтан схема, бастапқы деректер және admin сервер әр іске қосылғанда автоматты жасалады. Жарияланған қызметте тіркелген пайдаланушылар мен жаңа жазбалар сақталмайды. Тұрақты сақтау үшін SQLite орнына басқарылатын база (мысалы, PostgreSQL) қажет.
- **Суық іске қосу.** Тегін қызмет 15 минут сұраныс болмаса тоқтайды, келесі сұраныста қайта қосылуға шамамен бір минут кетеді.

## Жоба құрылымы

```
src/
  app.js                  сервер, маршруттар
  db/                     схема, байланыс, seed (seedDatabase, seedAdmin)
  routes/                 auth, books, authors, readers, borrowings, users, external, admin, views
  controllers/            бизнес-логика
  middleware/             auth (authenticate, authorize, selfOrAdmin), валидация, қателерді өңдеу
  docs/                   OpenAPI сипаттамасы (Swagger)
  views/                  EJS беттері
postman/                  Postman коллекциясы
```

## Қауіпсіздік

- Құпия сөздер `bcryptjs` арқылы хэштеледі (10 раунд), хэш ешқашан жауапта қайтарылмайды.
- Қате email және қате құпия сөз үшін жауап бірдей (401), сондықтан email-дің бар-жоғы жасырын.
- Пайдаланушы рөлі әр сұраныста базадан оқылады, сондықтан рөл өзгерсе, токенді жаңартудың қажеті жоқ.
- Admin өз рөлін өзгерте алмайды.
- `.env` және `library.db` репозиторийге түспейді (`.gitignore`).
