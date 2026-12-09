const id = { $ref: '#/components/parameters/IdParam' };
const err = (description, example) => ({
  description,
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: example } }
  }
});
const bearer = [{ bearerAuth: [] }];
const authorExample = {
  id: 1,
  full_name: 'Абай Құнанбайұлы',
  birth_year: 1845,
  country: 'Қазақстан',
  biography: 'Қазақ ақыны, ағартушы.',
  created_at: '2026-12-02 08:02:35',
  books_count: 1
};
const body = {
  required: true,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/AuthorInput' },
      example: { full_name: 'Жусіпбек Аймауытов', birth_year: 1889, country: 'Қазақстан' }
    }
  }
};
const authorResponse = (description) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Author' }, example: authorExample } }
});

module.exports = {
  '/api/authors': {
    get: {
      tags: ['Authors'],
      summary: 'Авторлар тізімі (ашық)',
      responses: {
        200: {
          description: 'Авторлар тізімі (books_count бар)',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/Author' } },
              example: [authorExample]
            }
          }
        }
      }
    },
    post: {
      tags: ['Authors'],
      summary: 'Автор қосу (тек admin)',
      security: bearer,
      requestBody: body,
      responses: {
        201: authorResponse('Автор жасалды'),
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    }
  },

  '/api/authors/{id}': {
    get: {
      tags: ['Authors'],
      summary: 'Автор және оның кітаптары (ашық)',
      parameters: [id],
      responses: {
        200: authorResponse('Автор деректері, кітаптарымен бірге'),
        400: err('ID дұрыс емес', 'ID оң бүтін сан болуы керек'),
        404: err('Автор табылмады', 'Автор табылмады')
      }
    },
    put: {
      tags: ['Authors'],
      summary: 'Авторды өзгерту (тек admin)',
      security: bearer,
      parameters: [id],
      requestBody: body,
      responses: {
        200: authorResponse('Автор жаңартылды'),
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: err('Автор табылмады', 'Автор табылмады')
      }
    },
    delete: {
      tags: ['Authors'],
      summary: 'Авторды өшіру (тек admin)',
      description: 'Кітабы бар автор өшірілмейді (409).',
      security: bearer,
      parameters: [id],
      responses: {
        200: {
          description: 'Автор өшірілді',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: err('Автор табылмады', 'Автор табылмады'),
        409: err('Автордың кітаптары бар', 'Байланысты жазбалар бар, әрекетті орындау мүмкін емес')
      }
    }
  }
};