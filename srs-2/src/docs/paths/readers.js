const id = { $ref: '#/components/parameters/IdParam' };
const err = (description, example) => ({
  description,
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: example } }
  }
});
const bearer = [{ bearerAuth: [] }];
const readerExample = {
  id: 3,
  full_name: 'Test User',
  email: 'test1@example.com',
  phone: null,
  birth_date: null,
  address: null,
  created_at: '2026-12-02 08:19:58',
  card_number: 'LIB-0003',
  card_status: 'active',
  card_expires_at: '2028-12-02'
};
const readerResponse = (description) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Reader' }, example: readerExample } }
});
const body = {
  required: true,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ReaderInput' },
      example: { full_name: 'Test User', email: 'test1@example.com', phone: '+77010000003' }
    }
  }
};

module.exports = {
  '/api/readers': {
    get: {
      tags: ['Readers'],
      summary: 'Барлық оқырмандар (тек admin)',
      security: bearer,
      responses: {
        200: {
          description: 'Оқырмандар тізімі, билет деректерімен',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/Reader' } },
              example: [readerExample]
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    },
    post: {
      tags: ['Readers'],
      summary: 'Оқырман жасау (тек admin)',
      description: 'Оқырман жазбасымен бірге оқырман билеті автоматты жасалады (LIB-0001 форматы, мерзімі 2 жыл).',
      security: bearer,
      requestBody: body,
      responses: {
        201: readerResponse('Оқырман жасалды'),
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        409: err('Email бұрыннан бар', 'Бұл мән бұрыннан бар')
      }
    }
  },

  '/api/readers/{id}': {
    get: {
      tags: ['Readers'],
      summary: 'Оқырманды ID бойынша алу (admin немесе өз жазбасы)',
      security: bearer,
      parameters: [id],
      responses: {
        200: readerResponse('Оқырман деректері'),
        400: err('ID дұрыс емес', 'ID оң бүтін сан болуы керек'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: err('Оқырман табылмады', 'Оқырман табылмады')
      }
    },
    put: {
      tags: ['Readers'],
      summary: 'Оқырманды өзгерту (admin немесе өз жазбасы)',
      security: bearer,
      parameters: [id],
      requestBody: body,
      responses: {
        200: readerResponse('Оқырман жаңартылды'),
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: err('Оқырман табылмады', 'Оқырман табылмады'),
        409: err('Email бұрыннан бар', 'Бұл мән бұрыннан бар')
      }
    },
    delete: {
      tags: ['Readers'],
      summary: 'Оқырманды өшіру (тек admin)',
      description: 'Оқырманның билеті мен аккаунты да өшеді. Кітап алу тарихы бар оқырман өшірілмейді (409).',
      security: bearer,
      parameters: [id],
      responses: {
        200: {
          description: 'Оқырман өшірілді',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MessageResponse' },
              example: { message: 'Оқырман өшірілді' }
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: err('Оқырман табылмады', 'Оқырман табылмады'),
        409: err('Байланысты жазбалар бар', 'Байланысты жазбалар бар, әрекетті орындау мүмкін емес')
      }
    }
  }
};