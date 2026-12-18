# Dispatch – news backend (Node, Express, MongoDB)

Pulls Indian headlines from **Google News RSS** (India edition, free, no API key),
stores them in MongoDB, and serves them as a JSON API.

## Run
    npm install
    cp .env.example .env     # set MONGODB_URI (local or Atlas) and ADMIN_KEY
    npm run dev              # http://localhost:5000

News is fetched on startup and then every 15 minutes (`REFRESH_CRON`).
Old stories are deleted automatically after `RETENTION_DAYS`.

## API
| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | liveness check |
| GET | `/api/categories` | India, World, Business, Technology, Science, Sports, Culture |
| GET | `/api/articles` | query: `category`, `q` (search), `page`, `limit` (max 50) |
| GET | `/api/articles/:id` | single article |
| POST | `/api/refresh` | header `x-admin-key: <ADMIN_KEY>`; fetches news now |

Article fields: `id, title, summary, link, source, category, image, publishedAt`.

## Notes
- Google News links open the original publisher's page. The feed has the headline,
  publisher and time, not the full text, so show "Read full story" using `link`.
- The feed has no images, so `image` is `null`. Use a placeholder in the frontend.
- To add another source (The Hindu, BBC), add `{ category, url }` to `src/config/feeds.js`.
  Any RSS feed works. Search any topic with `searchFeed('cricket')`.

## Connect the React frontend
Add `VITE_API_URL=http://localhost:5000/api` to the frontend `.env`, then:

    const API = import.meta.env.VITE_API_URL;
    export const getArticles = (params = {}) =>
      fetch(`${API}/articles?${new URLSearchParams(params)}`).then((r) => r.json());
    export const getArticle = (id) => fetch(`${API}/articles/${id}`).then((r) => r.json());

Replace `ARTICLES` in `src/data.js` with these calls, compute "x min ago" from `publishedAt`,
and add `India` to the category list.
