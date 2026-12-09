const id = { $ref: '#/components/parameters/IdParam' };
const err = (description, example) => ({
  description,
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: example } }
  }
});
const bearer = [{ bearerAuth: [] }];
const userExample = {
  id: 2,
  name: 'Test User',
  email: 'test1@example.com',
  role: 'user',
  reader_id: 3,
  created_at: '2026-12-02 08:19:58'
};

module.exports = {
  '/api/users': {
    get: {
      tags: ['Users'],
      summary: 'Барлық пайдаланушылар (тек admin)',
      description: 'password_hash қайтарылмайды.',
      security: bearer,
      responses: {
        200: {
          description: 'Пайдаланушылар тізімі',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/User' } },
              example: [userExample]
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    }
  },

  '/api/users/{id}/role': {
    patch: {
      tags: ['Users'],
      summary: 'Пайдаланушыға рөл тағайындау (тек admin)',
      description: 'Admin өз рөлін өзгерте алмайды. Жаңа рөл келесі сұраныстан бастап күшіне енеді.',
      security: bearer,
      parameters: [id],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/RoleInput' },
            example: { role: 'admin' }
          }
        }
      },
      responses: {
        200: {
          description: 'Рөл өзгертілді',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/User' },
              example: { ...userExample, role: 'admin' }
            }
          }
        },
        400: {
          description: 'Рөл жарамсыз не өз рөлін өзгертуге әрекет',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
              example: { error: 'Өз рөліңізді өзгертуге болмайды' }
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: err('Пайдаланушы табылмады', 'Пайдаланушы табылмады')
      }
    }
  },

  '/api/admin/test-error': {
    get: {
      tags: ['Admin'],
      summary: '500 қатесін тексеру (тек admin)',
      description: 'Әдейі қате тастайды. Серверлік қатенің мәтіні клиентке берілмейді, тек жалпы хабарлама қайтады.',
      security: bearer,
      responses: {
        500: err('Сервер қатесі', 'Сервер қатесі'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    }
  }
};