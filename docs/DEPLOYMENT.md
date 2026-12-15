# Deployment

Order matters: database, then backend, then frontend. The frontend build reads content from the live backend.

These steps have not been run against the hosting services yet. Menu names there may differ slightly.

## 1. GitHub

Push the `PORTFOLIO` folder to a repository. `.env` files are ignored by Git; check that none appear in the commit.

## 2. Database (Neon)

Create a project and copy two connection strings: the pooled one for `DATABASE_URL`, and the direct one for `DIRECT_DATABASE_URL`, which migrations use.

## 3. Cloudinary

Copy the cloud name, API key and API secret. Free accounts may block PDF delivery: in Settings → Security, allow delivery of PDF and ZIP files, or the CV and PDF certificates will not open.

## 4. Email (Resend)

Create an API key. Without your own domain, Resend only delivers to the address you signed up with, so sign up with the address that should receive your messages. With a verified domain, set `MAIL_FROM` to an address on it.

To use Gmail instead, set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER`, `SMTP_PASSWORD` (an app password) and `MAIL_FROM`. Some free hosts block SMTP.

## 5. Backend (Render web service)

| Setting | Value |
|---|---|
| Root directory | `backend` |
| Build command | `npm ci --include=dev && npm run build && npm run db:deploy` |
| Start command | `npm run start:prod` |
| Health check path | `/api/health` |

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `24` |
| `DATABASE_URL`, `DIRECT_DATABASE_URL` | From Neon |
| `FRONTEND_URL` | The website's address, e.g. `https://your-site.vercel.app` (no slash at the end) |
| `JWT_ACCESS_SECRET`, `REVALIDATE_SECRET` | Two new random values. Do not reuse the local ones. |
| `CLOUDINARY_*` (three), `RESEND_API_KEY` | From steps 3 and 4 |
| `TRUST_PROXY_HOPS` | Start with `1`, then see step 8 |

Generate each secret with:

```
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## 6. Starting content and admin account

Run this once from your own computer, in `backend`, after `npm run build`. PowerShell:

```
$env:DATABASE_URL = "<Neon connection string>"
$env:ADMIN_EMAIL = "<your email>"
$env:ADMIN_PASSWORD = "<a new password, 12+ characters>"
npm run db:seed
npm run admin:create
```

Close that terminal afterwards, so later commands do not touch the live database. To move your local content instead of the starting content, use `pg_dump` and `pg_restore`; local uploads have to be uploaded again.

## 7. Frontend (Vercel)

Set the root directory to `frontend`. Vercel detects Next.js.

| Variable | Value |
|---|---|
| `BACKEND_URL` | The backend's address, e.g. `https://your-api.onrender.com` (no `/api`) |
| `SITE_URL` | The website's address, the same as `FRONTEND_URL` |
| `REVALIDATE_SECRET` | The same value as in the backend |

If the address Vercel gives you differs from what you entered, correct `FRONTEND_URL` and `SITE_URL` and redeploy both. A mismatch makes sign-in fail with "Request origin is not allowed".

## 8. Check it

1. Open the site, sign in at `/admin`, change some text and confirm the public page changes.
2. Upload your CV and open it from the home page.
3. Send yourself a message through the contact form.
4. While signed in, open `/api/admin/dashboard/connection`. `ip` must be your own public address (search "what is my IP"). If it is not, change `TRUST_PROXY_HOPS` by one and check again. Rate limits depend on this; if it is wrong, all visitors can share one limit.

## Running it

- **Logs:** the backend logs failed sign-ins, email failures and unexpected errors with stack traces. Visitors only see a general message.
- **Sleeping backends:** on a free plan the API may sleep. Cached public pages keep working, but the first admin visit or contact message can take up to a minute.
- **Database changes:** edit `prisma/schema.prisma`, run `npm run db:migrate -- --name what_changed` locally, and commit the new migration. The build command applies it.
- **Backups:** check what your Neon plan keeps, and take your own `pg_dump` before large changes.

## Docker (optional)

`docker compose up --build` starts PostgreSQL and the API; run the frontend with `npm run dev`. To build the frontend image, pass a `BACKEND_URL` the build can reach:

```
docker build --build-arg BACKEND_URL=https://your-api.example.com --build-arg SITE_URL=https://your-site.example.com frontend
```

The Docker files were written without Docker available, so they are untested.
