const Book = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    title: { type: 'string' },
    isbn: { type: 'string' },
    author_id: { type: 'integer' },
    author_name: { type: 'string' },
    genre: { type: 'string', nullable: true },
    publisher: { type: 'string', nullable: true },
    publish_year: { type: 'integer', nullable: true },
    pages: { type: 'integer', nullable: true },
    language: { type: 'string' },
    total_copies: { type: 'integer' },
    available_copies: { type: 'integer' },
    description: { type: 'string', nullable: true },
    created_at: { type: 'string' }
  }
};

const BookInput = {
  type: 'object',
  required: ['title', 'isbn', 'author_id'],
  properties: {
    title: { type: 'string', maxLength: 200 },
    isbn: { type: 'string', description: 'Тек сандар мен сызықша, 10-17 символ', example: '978-601-0000-09-7' },
    author_id: { type: 'integer', minimum: 1 },
    genre: { type: 'string' },
    publisher: { type: 'string' },
    publish_year: { type: 'integer', minimum: 1000, maximum: 2100 },
    pages: { type: 'integer', minimum: 1 },
    language: { type: 'string', example: 'kk' },
    total_copies: { type: 'integer', minimum: 0 },
    description: { type: 'string' }
  }
};

const Author = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    full_name: { type: 'string' },
    birth_year: { type: 'integer', nullable: true },
    country: { type: 'string', nullable: true },
    biography: { type: 'string', nullable: true },
    created_at: { type: 'string' },
    books_count: { type: 'integer' }
  }
};

const AuthorInput = {
  type: 'object',
  required: ['full_name'],
  properties: {
    full_name: { type: 'string', maxLength: 150 },
    birth_year: { type: 'integer', minimum: 1, maximum: 2100 },
    country: { type: 'string' },
    biography: { type: 'string' }
  }
};

const MessageResponse = {
  type: 'object',
  properties: { message: { type: 'string' } }
};

const Reader = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    full_name: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string', nullable: true },
    birth_date: { type: 'string', nullable: true },
    address: { type: 'string', nullable: true },
    created_at: { type: 'string' },
    card_number: { type: 'string', example: 'LIB-0003' },
    card_status: { type: 'string', enum: ['active', 'blocked', 'expired'] },
    card_expires_at: { type: 'string' }
  }
};

const ReaderInput = {
  type: 'object',
  required: ['full_name', 'email'],
  properties: {
    full_name: { type: 'string', maxLength: 150 },
    email: { type: 'string', format: 'email' },
    phone: { type: 'string', example: '+77010000003' },
    birth_date: { type: 'string', description: 'Формат YYYY-MM-DD', example: '2003-05-14' },
    address: { type: 'string' }
  }
};

const Borrowing = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    book_id: { type: 'integer' },
    reader_id: { type: 'integer' },
    borrowed_at: { type: 'string' },
    due_date: { type: 'string' },
    returned_at: { type: 'string', nullable: true },
    status: { type: 'string', enum: ['borrowed', 'returned'] },
    book_title: { type: 'string' },
    reader_name: { type: 'string' }
  }
};

const BorrowingInput = {
  type: 'object',
  required: ['book_id'],
  properties: {
    book_id: { type: 'integer', minimum: 1 },
    reader_id: {
      type: 'integer',
      minimum: 1,
      description: 'Admin үшін міндетті. User үшін елеусіз: әрдайым токендегі reader_id алынады'
    },
    days: { type: 'integer', minimum: 1, maximum: 60, description: 'Беру мерзімі (әдепкі 14 күн)' }
  }
};

const RoleInput = {
  type: 'object',
  required: ['role'],
  properties: { role: { type: 'string', enum: ['admin', 'user'] } }
};

const ExternalSearchResponse = {
  type: 'object',
  properties: {
    query: { type: 'string' },
    total: { type: 'integer', description: 'Open Library-дегі барлық сәйкес нәтиже саны' },
    results: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          authors: { type: 'array', items: { type: 'string' } },
          first_publish_year: { type: 'integer', nullable: true },
          open_library_url: { type: 'string' },
          cover_url: { type: 'string', nullable: true }
        }
      }
    }
  }
};

module.exports = {
  Book, BookInput, Author, AuthorInput, MessageResponse,
  Reader, ReaderInput, Borrowing, BorrowingInput, RoleInput, ExternalSearchResponse
};