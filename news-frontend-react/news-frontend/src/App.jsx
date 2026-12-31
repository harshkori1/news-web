
import { useEffect, useState } from 'react';
import {
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams
} from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || '';

function timeAgo(date) {
  if (!date) return 'Recently';

  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 60000)
  );

  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);

  return `${days} day${days > 1 ? 's' : ''} ago`;
}

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

function Header({ query, setQuery, categories }) {
  const [dark, setDark] = useState(
    () => localStorage.getItem('theme') === 'dark'
  );

  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <header className="header">
      <div className="bar">
        <span>{today}</span>

        <button
          className="ghost"
          onClick={() => setDark(!dark)}
          aria-pressed={dark}
        >
          {dark ? 'Light mode' : 'Dark mode'}
        </button>
      </div>

      <div className="masthead">
        <Link to="/" className="logo">Dispatch</Link>

        <input
          type="search"
          placeholder="Search stories"
          aria-label="Search stories"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            navigate('/');
          }}
        />
      </div>

      <nav className="nav" aria-label="Sections">
        <NavLink to="/" end>Top stories</NavLink>

        {categories.map((category) => (
          <NavLink
            key={category}
            to={`/c/${category.toLowerCase()}`}
          >
            {category}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

const Meta = ({ article }) => (
  <p className="meta">
    {article.category} · {timeAgo(article.publishedAt)}
    {article.source ? ` · ${article.source}` : ''}
  </p>
);

function ArticleImage({ article }) {
  if (article.image) {
    return <img src={article.image} alt="" loading="lazy" />;
  }

  return (
    <div className="article-placeholder">
      Image unavailable
    </div>
  );
}

function Lead({ article }) {
  return (
    <Link to={`/a/${article.id}`} className="lead">
      <ArticleImage article={article} />

      <h2>{article.title}</h2>

      <p>{article.summary || 'Read the full story.'}</p>

      <Meta article={article} />
    </Link>
  );
}

function Row({ article }) {
  return (
    <Link to={`/a/${article.id}`} className="row">
      <div>
        <Meta article={article} />

        <h3>{article.title}</h3>

        <p>{article.summary || 'Read the full story.'}</p>
      </div>

      <ArticleImage article={article} />
    </Link>
  );
}

function Feed({ articles, title, loading, error }) {
  if (loading) {
    return <p className="empty">Loading latest news...</p>;
  }

  if (error) {
    return <p className="empty">{error}</p>;
  }

  if (!articles.length) {
    return (
      <p className="empty">
        No stories found. Try another search or section.
      </p>
    );
  }

  const [lead, ...rest] = articles;

  return (
    <main>
      <h1 className="section-title">{title}</h1>

      <section className="front">
        <Lead article={lead} />

        <aside className="side">
          {rest.slice(0, 3).map((article) => (
            <Link
              key={article.id}
              to={`/a/${article.id}`}
              className="brief"
            >
              <Meta article={article} />
              <h3>{article.title}</h3>
            </Link>
          ))}
        </aside>
      </section>

      {rest.length > 3 && (
        <section>
          <h2 className="section-title small">Latest</h2>

          {rest.slice(3).map((article) => (
            <Row key={article.id} article={article} />
          ))}
        </section>
      )}
    </main>
  );
}

function Home({ query }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadArticles() {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({
          page: '1',
          limit: '50'
        });

        if (query.trim()) {
          params.set('q', query.trim());
        }

        const result = await fetchJSON(
          `${API}/api/articles?${params.toString()}`,
          { signal: controller.signal }
        );

        setArticles(result.data || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load news. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadArticles();

    return () => controller.abort();
  }, [query]);

  return (
    <Feed
      articles={articles}
      title={query ? `Results for "${query}"` : 'Top stories'}
      loading={loading}
      error={error}
    />
  );
}

function Category() {
  const { name } = useParams();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategory() {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({
          page: '1',
          limit: '50',
          category: name
        });

        const result = await fetchJSON(
          `${API}/api/articles?${params.toString()}`,
          { signal: controller.signal }
        );

        setArticles(result.data || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load this section.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCategory();

    return () => controller.abort();
  }, [name]);

  const title = name
    ? name.charAt(0).toUpperCase() + name.slice(1)
    : 'News';

  return (
    <Feed
      articles={articles}
      title={title}
      loading={loading}
      error={error}
    />
  );
}

function Article() {
  const { id } = useParams();

  const [article, setArticle] = useState(null);
  const [more, setMore] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadArticle() {
      setLoading(true);
      setError('');

      try {
        const result = await fetchJSON(
          `${API}/api/articles/${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );

        setArticle(result);

        if (result.category) {
          const params = new URLSearchParams({
            page: '1',
            limit: '3',
            category: result.category
          });

          const related = await fetchJSON(
            `${API}/api/articles?${params.toString()}`,
            { signal: controller.signal }
          );

          setMore(
            (related.data || []).filter(
              (item) => item.id !== result.id
            ).slice(0, 2)
          );
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load this article.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadArticle();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p className="empty">Loading article...</p>;
  }

  if (error) {
    return <p className="empty">{error}</p>;
  }

  if (!article) {
    return (
      <p className="empty">
        Story not found. <Link to="/">Back to top stories</Link>
      </p>
    );
  }

  return (
    <main className="article">
      <Meta article={article} />

      <h1>{article.title}</h1>

      <p className="dek">
        {article.summary || 'Read the original story below.'}
      </p>

      {article.image && (
        <img src={article.image} alt="" />
      )}

      <p className="byline">
        Source: {article.source || 'News source'}
      </p>

      {article.link && (
        <p>
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            Read full article at original source ↗
          </a>
        </p>
      )}

      {more.length > 0 && (
        <section>
          <h2 className="section-title small">
            More in {article.category}
          </h2>

          {more.map((item) => (
            <Row key={item.id} article={item} />
          ))}
        </section>
      )}
    </main>
  );
}

export default function App() {
  const [query, setQuery] = useState('');

  const [categories, setCategories] = useState([
    'India',
    'World',
    'Business',
    'Technology',
    'Science',
    'Sports',
    'Culture'
  ]);

  const [apiStatus, setApiStatus] = useState('Connecting...');

  useEffect(() => {
    let active = true;

    async function checkBackend() {
      try {
        await fetchJSON(`${API}/api/health`);

        if (active) {
          setApiStatus('Backend connected');
        }

        const result = await fetchJSON(`${API}/api/categories`);

        if (active && Array.isArray(result)) {
          setCategories(result);
        }
      } catch {
        if (active) {
          setApiStatus('Backend disconnected');
        }
      }
    }

    checkBackend();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Header
        query={query}
        setQuery={setQuery}
        categories={categories}
      />

      <div className="page">
        <Routes>
          <Route
            path="/"
            element={<Home query={query} />}
          />

          <Route
            path="/c/:name"
            element={<Category />}
          />

          <Route
            path="/a/:id"
            element={<Article />}
          />

          <Route
            path="*"
            element={
              <p className="empty">
                Page not found. <Link to="/">Go home</Link>
              </p>
            }
          />
        </Routes>
      </div>

      <div
        title={apiStatus}
        aria-label={apiStatus}
        style={{
          position: 'fixed',
          bottom: '16px',
          right: '16px',
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor:
            apiStatus === 'Backend connected'
              ? '#22c55e'
              : apiStatus === 'Connecting...'
                ? '#eab308'
                : '#ef4444',
          boxShadow: '0 0 6px rgba(0,0,0,0.25)',
          zIndex: 9999
        }}
      />

      <footer className="footer">
        © {new Date().getFullYear()} Dispatch. Powered by live news API.
      </footer>
    </>
  );
}
