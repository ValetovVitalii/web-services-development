const id = { $ref: '#/components/parameters/IdParam' };
const err = (description, example) => ({
  description,
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: example } }
  }
});
const bookExample = {
  id: 2,
  title: 'Абай жолы',
  isbn: '978-601-0000-02-8',
  author_id: 2,
  author_name: 'Мұхтар Әуезов',
  genre: 'Роман',
  publisher: 'Жазушы',
  publish_year: 1995,
  pages: 720,
  language: 'kk',
  total_copies: 5,
  available_copies: 4,
  description: 'Роман-эпопея.',
  created_at: '2026-12-02 08:02:35'
};
const bearer = [{ bearerAuth: [] }];
const body = {
  required: true,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/BookInput' },
      example: { title: 'Test Book', isbn: '978-601-0000-09-7', author_id: 1, genre: 'Test', total_copies: 2 }
    }
  }
};
const bookResponse = (description) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Book' }, example: bookExample } }
});

module.exports = {
  '/api/books': {
    get: {
      tags: ['Books'],
      summary: 'Кітаптар тізімі (ашық)',
      description: 'Іздеу регистрге тәуелсіз, кириллицамен де жұмыс істейді. format=xml болса, жауап XML форматында қайтады.',
      parameters: [
        { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Атауы бойынша іздеу' },
        { name: 'genre', in: 'query', schema: { type: 'string' }, description: 'Жанр бойынша сүзгі' },
        { name: 'author_id', in: 'query', schema: { type: 'integer' }, description: 'Автор ID бойынша сүзгі' },
        { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'xml'] } }
      ],
      responses: {
        200: {
          description: 'Кітаптар тізімі',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/Book' } },
              example: [bookExample]
            }
          }
        },
        400: { $ref: '#/components/responses/ValidationError' }
      }
    },
    post: {
      tags: ['Books'],
      summary: 'Кітап қосу (тек admin)',
      security: bearer,
      requestBody: body,
      responses: {
        201: bookResponse('Кітап жасалды (available_copies = total_copies)'),
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        409: err('ISBN бұрыннан бар', 'Бұл мән бұрыннан бар')
      }
    }
  },

  '/api/books/{id}': {
    get: {
      tags: ['Books'],
      summary: 'Кітапты ID бойынша алу (ашық)',
      parameters: [id, { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'xml'] } }],
      responses: {
        200: bookResponse('Кітап деректері'),
        400: err('ID дұрыс емес', 'ID оң бүтін сан болуы керек'),
        404: err('Кітап табылмады', 'Кітап табылмады')
      }
    },
    put: {
      tags: ['Books'],
      summary: 'Кітапты өзгерту (тек admin)',
      security: bearer,
      parameters: [id],
      requestBody: body,
      responses: {
        200: bookResponse('Кітап жаңартылды'),
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: err('Кітап табылмады', 'Кітап табылмады')
      }
    },
    delete: {
      tags: ['Books'],
      summary: 'Кітапты өшіру (тек admin)',
      security: bearer,
      parameters: [id],
      responses: {
        200: {
          description: 'Кітап өшірілді',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: err('Кітап табылмады', 'Кітап табылмады'),
        409: err('Кітапқа байланысты жазбалар бар', 'Байланысты жазбалар бар, әрекетті орындау мүмкін емес')
      }
    }
  }
};