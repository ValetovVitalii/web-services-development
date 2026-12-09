const auth = require('./paths/auth');

const spec = {
  openapi: '3.0.3',
  info: {
    title: 'Library Service API',
    version: '2.0.0',
    description:
      'Кітапхана ақпараттық жүйесінің қауіпсіз REST API-і (JWT, RBAC, Open Library интеграциясы).\n\n' +
      '**JWT қолдану:** /auth/login арқылы токен алыңыз, оң жақ жоғарыдағы **Authorize** батырмасын басып, токенді енгізіңіз (Bearer сөзінсіз, тек токен).'
  },
  servers: [{ url: '/', description: 'Ағымдағы сервер' }],
  tags: [{ name: 'Auth', description: 'Тіркеу, кіру, ағымдағы пайдаланушы' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },
    schemas: {
      Error: {
        type: 'object',
        properties: { error: { type: 'string' }, field: { type: 'string' } },
        required: ['error']
      },
      ValidationError: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Валидация қатесі' },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: { field: { type: 'string' }, message: { type: 'string' } }
            }
          }
        }
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', maxLength: 150 },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8, maxLength: 72 }
        }
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: { email: { type: 'string', format: 'email' }, password: { type: 'string' } }
      },
      UserShort: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          email: { type: 'string' },
          role: { type: 'string', enum: ['admin', 'user'] },
          reader_id: { type: 'integer', nullable: true }
        }
      },
      User: {
        allOf: [
          { $ref: '#/components/schemas/UserShort' },
          { type: 'object', properties: { created_at: { type: 'string' } } }
        ]
      },
      AuthResponse: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: { $ref: '#/components/schemas/UserShort' }
        }
      }
    },
    responses: {
      ValidationError: {
        description: 'Валидация қатесі',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ValidationError' },
            example: {
              error: 'Валидация қатесі',
              details: [{ field: 'password', message: 'Құпия сөз 8 мен 72 символ аралығында болуы керек' }]
            }
          }
        }
      },
      Unauthorized: {
        description: 'Токен жоқ, жарамсыз немесе мерзімі өткен',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: { error: 'Токен жарамсыз' }
          }
        }
      },
      Forbidden: {
        description: 'Рұқсат жоқ (рөл жетпейді немесе басқа біреудің ресурсы)',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: { error: 'Бұл әрекетке рұқсатыңыз жоқ' }
          }
        }
      },
      NotFound: {
        description: 'Ресурс табылмады',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: { error: 'Жазба табылмады' }
          }
        }
      }
    }
  },
  paths: { ...auth }
};

spec.tags.push(
  { name: 'Books', description: 'Кітаптар каталогы (GET ашық, өзгерту тек admin)' },
  { name: 'Authors', description: 'Авторлар (GET ашық, өзгерту тек admin)' }
);
Object.assign(spec.components.schemas, require('./schemas'));
spec.components.parameters = {
  IdParam: {
    name: 'id',
    in: 'path',
    required: true,
    schema: { type: 'integer', minimum: 1 },
    description: 'Ресурстың ID-і (оң бүтін сан)'
  }
};
spec.tags.push(
  { name: 'Readers', description: 'Оқырмандар (admin: барлығы, user: тек өз жазбасы)' },
  { name: 'Borrowings', description: 'Кітап беру/қайтару (admin: барлығы, user: тек өзінікі)' },
  { name: 'Users', description: 'Пайдаланушылар және рөл тағайындау (тек admin)' },
  { name: 'External', description: 'Сыртқы API интеграциясы (Open Library)' },
  { name: 'Admin', description: '500 қатесін тексеруге арналған тест endpoint-і' }
);
Object.assign(
  spec.paths,
  require('./paths/books'),
  require('./paths/authors'),
  require('./paths/readers'),
  require('./paths/borrowings'),
  require('./paths/users'),
  require('./paths/external')
);

module.exports = spec;