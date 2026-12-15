# API

Everything is under `/api`. Interactive documentation is at `http://localhost:4000/api/docs` in development. It is off in production unless `ENABLE_SWAGGER=true`.

## Public

| Method | Path | Notes |
|---|---|---|
| GET | `/profile`, `/settings`, `/skills`, `/experience`, `/research`, `/education`, `/certifications` | |
| GET | `/projects` | `page`, `limit`, `search`, `category`, `technology`, `featured`, `sort`, `order` |
| GET | `/projects/:slug` | Drafts return 404 |
| POST | `/contact` | 5 per hour per address |
| GET | `/health` | Also checks the database |

## Admin

All need a signed-in session, and changes must come from the website's own address (`Origin` header).

| Path under `/admin` | Methods |
|---|---|
| `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/change-password` | POST |
| `/auth/me` | GET |
| `/projects`, `/experience`, `/research`, `/education`, `/certifications` | GET, POST; `/:id` GET, PATCH, DELETE; `/reorder` PATCH |
| `/skills`, `/skill-categories` | POST; `/:id` PATCH, DELETE; `/reorder` PATCH; GET `/skills` lists both |
| `/technologies` | GET; `/:id` PATCH, DELETE |
| `/profile`, `/settings` | GET, PATCH |
| `/messages` | GET (`view` = `inbox`, `unread`, `archived`); `/:id` GET, PATCH, DELETE |
| `/media` | POST, multipart: `file`, `purpose` |
| `/dashboard`, `/dashboard/connection` | GET |

Lists return `{ data, meta: { page, limit, total, totalPages } }`. Errors return `{ statusCode, message }`.

## Sessions

Login sets two HTTP-only, SameSite=Strict cookies: a 15-minute access token and a 7-day refresh token. Each refresh replaces the refresh token. Using an old one again ends the session.
