import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ARTICLES, CATEGORIES, timeAgo } from './data.js';

function Header({ query, setQuery }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const navigate = useNavigate();
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <header className="header">
      <div className="bar">
        <span>{today}</span>
        <button className="ghost" onClick={() => setDark(!dark)} aria-pressed={dark}>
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
          onChange={(e) => { setQuery(e.target.value); navigate('/'); }}
        />
      </div>
      <nav className="nav" aria-label="Sections">
        <NavLink to="/" end>Top stories</NavLink>
        {CATEGORIES.map((c) => <NavLink key={c} to={`/c/${c.toLowerCase()}`}>{c}</NavLink>)}
      </nav>
    </header>
  );
}

const Meta = ({ a }) => <p className="meta">{a.category} · {timeAgo(a.minutesAgo)} · {a.read} min read</p>;

function Lead({ a }) {
  return (
    <Link to={`/a/${a.id}`} className="lead">
      <img src={a.image} alt="" />
      <h2>{a.title}</h2>
      <p>{a.summary}</p>
      <Meta a={a} />
    </Link>
  );
}

function Row({ a }) {
  return (
    <Link to={`/a/${a.id}`} className="row">
      <div>
        <Meta a={a} />
        <h3>{a.title}</h3>
        <p>{a.summary}</p>
      </div>
      <img src={a.image} alt="" loading="lazy" />
    </Link>
  );
}

function Feed({ articles, title }) {
  if (!articles.length) return <p className="empty">No stories match. Try a different word or section.</p>;
  const [lead, ...rest] = articles;
  return (
    <main>
      <h1 className="section-title">{title}</h1>
      <section className="front">
        <Lead a={lead} />
        <aside className="side">
          {rest.slice(0, 3).map((a) => (
            <Link key={a.id} to={`/a/${a.id}`} className="brief">
              <Meta a={a} />
              <h3>{a.title}</h3>
            </Link>
          ))}
        </aside>
      </section>
      {rest.length > 3 && (
        <section>
          <h2 className="section-title small">Latest</h2>
          {rest.slice(3).map((a) => <Row key={a.id} a={a} />)}
        </section>
      )}
    </main>
  );
}

function Article() {
  const { id } = useParams();
  const a = ARTICLES.find((x) => x.id === id);
  if (!a) return <p className="empty">Story not found. <Link to="/">Back to top stories</Link></p>;
  const more = ARTICLES.filter((x) => x.category === a.category && x.id !== a.id).slice(0, 2);
  return (
    <main className="article">
      <Meta a={a} />
      <h1>{a.title}</h1>
      <p className="dek">{a.summary}</p>
      <p className="byline">By {a.author}</p>
      <img src={a.image} alt="" />
      {a.body.map((p, i) => <p key={i}>{p}</p>)}
      {more.length > 0 && (
        <section>
          <h2 className="section-title small">More in {a.category}</h2>
          {more.map((x) => <Row key={x.id} a={x} />)}
        </section>
      )}
    </main>
  );
}

function Category() {
  const { name } = useParams();
  const list = ARTICLES.filter((a) => a.category.toLowerCase() === name);
  return <Feed articles={list} title={name.charAt(0).toUpperCase() + name.slice(1)} />;
}


export default function App() {
  const [query, setQuery] = useState('');
  const [apiStatus, setApiStatus] = useState('Connecting...');

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || ''}/api/health`)
      .then(res => {
        if (!res.ok) throw new Error('API failed');
        return res.json();
      })
      .then(() => setApiStatus('Backend connected'))
      .catch(() => setApiStatus('Backend disconnected'));
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? ARTICLES.filter((a) =>
          (a.title + a.summary).toLowerCase().includes(q))
      : ARTICLES;
  }, [query]);

  return (
    <>
      <Header query={query} setQuery={setQuery} />

      <p style={{
        textAlign: 'center',
        color: apiStatus === 'Backend connected' ? 'green' : 'red'
      }}>
        {apiStatus}
      </p>

      <div className="page">
        <Routes>
          <Route path="/" element={
            <Feed articles={results}
              title={query ? `Results for “${query}”` : 'Top stories'}
            />
          } />
          <Route path="/c/:name" element={<Category />} />
          <Route path="/a/:id" element={<Article />} />
          <Route path="*" element={
            <p className="empty">
              Page not found. <Link to="/">Go home</Link>
            </p>
          } />
        </Routes>
      </div>

      <footer className="footer">
        © {new Date().getFullYear()} Dispatch. CI/CD Test Project — Deployment Test #1.      </footer>
    </>
  );
}

