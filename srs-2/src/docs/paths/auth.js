module.exports = {
  '/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Жаңа пайдаланушыны тіркеу',
      description:
        'Аккаунт, оқырман жазбасы және оқырман билеті автоматты жасалады. Рөл әрдайым user болады (body-дегі role елеусіз).',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/RegisterRequest' },
            example: { name: 'Test User', email: 'test1@example.com', password: 'Test12345' }
          }
        }
      },
      responses: {
        201: {
          description: 'Пайдаланушы тіркелді',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/User' },
              example: {
                id: 2,
                name: 'Test User',
                email: 'test1@example.com',
                role: 'user',
                reader_id: 3,
                created_at: '2026-12-02 08:19:58'
              }
            }
          }
        },
        400: { $ref: '#/components/responses/ValidationError' },
        409: {
          description: 'Бұл email бұрыннан тіркелген',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
              example: { error: 'Бұл email бұрыннан тіркелген', field: 'email' }
            }
          }
        }
      }
    }
  },

  '/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Жүйеге кіру (JWT токенін алу)',
      description: 'Токен 1 сағатқа жарамды. Қате email немесе пароль үшін жауап бірдей (401).',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/LoginRequest' },
            example: { email: 'admin@library.kz', password: 'Admin12345' }
          }
        }
      },
      responses: {
        200: {
          description: 'Сәтті кіру',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AuthResponse' },
              example: {
                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                user: { id: 1, name: 'Кітапханашы', email: 'admin@library.kz', role: 'admin', reader_id: null }
              }
            }
          }
        },
        400: { $ref: '#/components/responses/ValidationError' },
        401: {
          description: 'Email немесе құпия сөз қате',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
              example: { error: 'Email немесе құпия сөз қате' }
            }
          }
        }
      }
    }
  },

  '/auth/me': {
    get: {
      tags: ['Auth'],
      summary: 'Ағымдағы пайдаланушы туралы ақпарат',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'Пайдаланушы деректері',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserShort' },
              example: { id: 2, name: 'Test User', email: 'test1@example.com', role: 'user', reader_id: 3 }
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' }
      }
    }
  }
};