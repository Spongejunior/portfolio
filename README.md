# Joseph Banda: portfolio website

A portfolio with a private admin area. All content lives in PostgreSQL and is edited at `/admin`; nothing needs a code change or a redeploy.

| Folder | What it is |
|---|---|
| [backend](backend) | NestJS REST API, Prisma, PostgreSQL |
| [frontend](frontend) | Next.js public site and admin area |
| [docs](docs) | [Deployment](docs/DEPLOYMENT.md), [admin guide](docs/ADMIN_GUIDE.md), [API](docs/API.md) |

## Run it on your computer

You need Node.js 22.18 or newer (or 24) and PostgreSQL.

1. Put your PostgreSQL password in `backend/.env` as `PG_PASSWORD=...` and save.
2. Set up the database, starting content and admin account:

   ```
   cd backend
   npm install
   npm run db:setup
   ```

3. Start the API and leave it running:

   ```
   npm run dev
   ```

4. In a second terminal, start the website:

   ```
   cd frontend
   npm install
   npm run dev
   ```

Open http://localhost:3000. The admin area is at http://localhost:3000/admin. Your sign-in details are `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`.

Until Cloudinary keys are set, uploads are stored in `backend/uploads`. This is for development only.

## Tests

The API tests run against a real database, which they **wipe**. Create a separate one whose name ends in `_test`:

```
cd backend
npm run build
TEST_DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/portfolio_test npm test
```

In PowerShell, set the variable first: `$env:TEST_DATABASE_URL = "postgresql://..."`.

## Good to know

- `frontend/scripts/next.mjs` starts Next.js. If Windows Smart App Control blocks the native compiler, it uses Next.js's WebAssembly compiler instead.
- To reset a forgotten admin password, change `ADMIN_PASSWORD` in `backend/.env` and run `npm run admin:create` in `backend`.
