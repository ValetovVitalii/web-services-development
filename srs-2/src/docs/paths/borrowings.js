const id = { $ref: '#/components/parameters/IdParam' };
const err = (description, example) => ({
  description,
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: example } }
  }
});
const bearer = [{ bearerAuth: [] }];
const borrowingExample = {
  id: 2,
  book_id: 3,
  reader_id: 3,
  borrowed_at: '2026-12-02',
  due_date: '2026-12-16',
  returned_at: null,
  status: 'borrowed',
  book_title: 'Қилы заман',
  reader_name: 'Test User'
};
const borrowingResponse = (description) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Borrowing' }, example: borrowingExample } }
});

module.exports = {
  '/api/borrowings': {
    get: {
      tags: ['Borrowings'],
      summary: 'Кітап алу тізімі (admin: барлығы, user: тек өзінікі)',
      description: 'User үшін reader_id параметрі елеусіз: әрдайым токендегі оқырман қолданылады.',
      security: bearer,
      parameters: [
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['borrowed', 'returned'] } },
        { name: 'reader_id', in: 'query', schema: { type: 'integer' }, description: 'Тек admin үшін' }
      ],
      responses: {
        200: {
          description: 'Жазбалар тізімі',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/Borrowing' } },
              example: [borrowingExample]
            }
          }
        },
        400: err('Параметр қате', 'status тек borrowed немесе returned болуы керек'),
        401: { $ref: '#/components/responses/Unauthorized' }
      }
    },
    post: {
      tags: ['Borrowings'],
      summary: 'Кітап беру (admin: кез келген оқырман үшін, user: тек өзі үшін)',
      security: bearer,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/BorrowingInput' },
            example: { book_id: 3, days: 14 }
          }
        }
      },
      responses: {
        201: borrowingResponse('Кітап берілді, available_copies 1-ге азайды'),
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: err('Билет белсенді емес не мерзімі өткен', 'Оқырман билеті белсенді емес немесе мерзімі өткен'),
        404: err('Кітап не оқырман табылмады', 'Кітап табылмады'),
        409: err('Бос дана жоқ не кітап қайтарылмаған', 'Кітаптың бос даналары жоқ')
      }
    }
  },

  '/api/borrowings/{id}': {
    get: {
      tags: ['Borrowings'],
      summary: 'Жазбаны ID бойынша алу (admin немесе иесі)',
      security: bearer,
      parameters: [id],
      responses: {
        200: borrowingResponse('Жазба деректері'),
        400: err('ID дұрыс емес', 'ID оң бүтін сан болуы керек'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },

  '/api/borrowings/{id}/return': {
    put: {
      tags: ['Borrowings'],
      summary: 'Кітапты қайтару (admin немесе иесі)',
      description: 'Жазба returned күйіне өтеді, available_copies 1-ге артады.',
      security: bearer,
      parameters: [id],
      responses: {
        200: borrowingResponse('Кітап қайтарылды'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        409: err('Кітап бұрын қайтарылған', 'Кітап бұрын қайтарылған')
      }
    }
  }
};