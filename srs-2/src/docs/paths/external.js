const err = (description, example, service) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
      example: service ? { error: example, service } : { error: example }
    }
  }
});

module.exports = {
  '/api/external/books/search': {
    get: {
      tags: ['External'],
      summary: 'Open Library-ден кітап іздеу',
      description:
        'Open Library сыртқы API-іне сұраныс жібереді, нәтижені қысқартып қайтарады (ең көбі 5 кітап). Сервис қолжетімсіз болса 502, 5 секундта жауап бермесе 504.',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'q',
          in: 'query',
          required: true,
          schema: { type: 'string', minLength: 1, maxLength: 100 },
          description: 'Іздеу сөзі',
          example: 'abai'
        }
      ],
      responses: {
        200: {
          description: 'Іздеу нәтижелері',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ExternalSearchResponse' },
              example: {
                query: 'abai',
                total: 290,
                results: [
                  {
                    title: 'Abaĭ',
                    authors: ['Abaĭ Qūnanbaev'],
                    first_publish_year: 1970,
                    open_library_url: 'https://openlibrary.org/works/OL32006709W',
                    cover_url: null
                  }
                ]
              }
            }
          }
        },
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        502: err('Сыртқы сервис қолжетімсіз не қате жауап қайтарды', 'Сыртқы сервис қолжетімсіз', 'Open Library'),
        504: err('Сыртқы сервис уақытында жауап бермеді', 'Сыртқы сервис уақытында жауап бермеді', 'Open Library')
      }
    }
  }
};