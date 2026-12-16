# Deployment

The website and the API deploy together as one Vercel project with two services, set up in `vercel.json`. `/api/...` goes to `backend` and everything else to `frontend`, on one domain. Vercel Services are in beta.

These steps have not been run against the hosting services yet. Menu names there may differ slightly.

## 1. GitHub

Push the `PORTFOLIO` folder to a repository. `.env` files are ignored by Git; check that none appear in the commit.

## 2. Database (Neon)

Create a project and copy two connection strings: the pooled one for `DATABASE_URL`, and the direct one for `DIRECT_DATABASE_URL`, which migrations use. If you add Neon through Vercel's Storage tab instead, both connections are set for you and you can skip these two variables.

## 3. Cloudinary

Copy the cloud name, API key and API secret. Free accounts may block PDF delivery: in Settings → Security, allow delivery of PDF and ZIP files, or the CV and PDF certificates will not open.

## 4. Email (Resend)

Create an API key. Without your own domain, Resend only delivers to the address you signed up with, so sign up with the address that should receive your messages. With a verified domain, set `MAIL_FROM` to an address on it.

To use Gmail instead, set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER`, `SMTP_PASSWORD` (an app password) and `MAIL_FROM`. Some free hosts block SMTP.

## 5. Vercel

Import the repository and leave the root directory as the repository root, so Vercel finds `vercel.json`. The framework preset must be Services. If the root directory is `frontend`, the API is not deployed and every page fails. Add these environment variables before the first deployment:

| Variable | Value |
|---|---|
| `DATABASE_URL`, `DIRECT_DATABASE_URL` | From Neon |
| `JWT_ACCESS_SECRET`, `REVALIDATE_SECRET` | Two new random values. Do not reuse the local ones. |
| `CLOUDINARY_*` (three), `RESEND_API_KEY` | From steps 3 and 4 |

Do not set `BACKEND_URL` or `FRONTEND_INTERNAL_URL`: Vercel fills them in from the bindings in `vercel.json`. `FRONTEND_URL`, `SITE_URL` and `TRUST_PROXY_HOPS` have working defaults on Vercel, as long as its system environment variables are exposed to the project (a project setting).

Production deployments run the database migrations. Preview deployments do not, but they use whichever database their variables point to. Give previews their own Neon branch, or they will edit live content.

Generate each secret with:

```
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## 6. Starting content and admin account

Run this once, after the first production deployment has created the tables, from your own computer in `backend` after `npm run build`. PowerShell:

```
$env:DATABASE_URL = "<Neon connection string>"
$env:ADMIN_EMAIL = "<your email>"
$env:ADMIN_PASSWORD = "<a new password, 12+ characters>"
npm run db:seed
npm run admin:create
```

Close that terminal afterwards, so later commands do not touch the live database. To move your local content instead of the starting content, use `pg_dump` and `pg_restore`; local uploads have to be uploaded again.

## 7. Check it

1. Open the site, sign in at `/admin`, change some text and confirm the public page changes.
2. Upload your CV and open it from the home page.
3. Send yourself a message through the contact form.
4. While signed in, open `/api/admin/dashboard/connection`. `ip` must be your own public address (search "what is my IP"). If it is not, change `TRUST_PROXY_HOPS` by one and check again. Rate limits depend on this; if it is wrong, all visitors can share one limit.

## Running it

- **Logs:** the backend logs failed sign-ins, email failures and unexpected errors with stack traces. Visitors only see a general message.
- **Uploads:** Vercel accepts requests up to 4.5 MB, so larger files are refused even though the admin allows PDFs up to 10 MB.
- **Rate limits** are counted separately in each running copy of the API, so they are looser than on a single server.
- **Database changes:** edit `prisma/schema.prisma`, run `npm run db:migrate -- --name what_changed` locally, and commit the new migration. The next production deployment applies it.
- **Backups:** check what your Neon plan keeps, and take your own `pg_dump` before large changes.

## Docker (optional)

`docker compose up --build` starts PostgreSQL and the API; run the frontend with `npm run dev`. To build the frontend image, pass a `BACKEND_URL` the build can reach:

```
docker build --build-arg BACKEND_URL=https://your-api.example.com --build-arg SITE_URL=https://your-site.example.com frontend
```

The Docker files were written without Docker available, so they are untested.
