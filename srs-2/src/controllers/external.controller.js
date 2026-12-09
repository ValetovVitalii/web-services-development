const getBaseUrl = () => process.env.OPENLIBRARY_BASE_URL || 'https://openlibrary.org';

async function searchBooks(req, res) {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q || q.length > 100) {
    return res.status(400).json({
      error: 'Валидация қатесі',
      details: [{ field: 'q', message: 'q міндетті, ұзындығы 1-100 символ болуы керек' }]
    });
  }

  const url = new URL('/search.json', getBaseUrl());
  url.searchParams.set('q', q);
  url.searchParams.set('limit', '5');
  url.searchParams.set('fields', 'key,title,author_name,first_publish_year,cover_i');

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'library-service-student-project' }
    });

    if (!response.ok) {
      return res.status(502).json({
        error: 'Сыртқы сервис қате жауап қайтарды',
        service: 'Open Library',
        status: response.status
      });
    }

    const data = await response.json();
    const results = (data.docs || []).map((d) => ({
      title: d.title,
      authors: d.author_name || [],
      first_publish_year: d.first_publish_year || null,
      open_library_url: `https://openlibrary.org${d.key}`,
      cover_url: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null
    }));

    res.status(200).json({ query: q, total: data.numFound ?? results.length, results });
  } catch (err) {
    if (err.name === 'TimeoutError') {
      return res.status(504).json({ error: 'Сыртқы сервис уақытында жауап бермеді', service: 'Open Library' });
    }
    res.status(502).json({ error: 'Сыртқы сервис қолжетімсіз', service: 'Open Library' });
  }
}

module.exports = { searchBooks };