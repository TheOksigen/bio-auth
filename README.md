# Passkey Fleet

Production-ready passwordless authentication app built with:

- Next.js App Router
- TypeScript
- Better Auth
- `@better-auth/passkey`
- Drizzle ORM + PostgreSQL
- Tailwind CSS
- shadcn/ui
- Bun

## Setup

```bash
bun install
cp .env.example .env
docker compose up -d
bun run db:migrate
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment

`.env.example`

```env
NODE_ENV=development
DATABASE_URL=postgres://postgres:postgres@localhost:5432/passkey_auth
BETTER_AUTH_SECRET=replace-with-a-32-character-secret
BETTER_AUTH_URL=http://localhost:3000
```

Generate a production secret with:

```bash
openssl rand -base64 32
```

## Database commands

```bash
bun run db:generate
bun run db:migrate
bun run db:studio
```

The generated SQL migration lives in `drizzle/`.

## Auth behavior

- New users register with email + passkey only.
- Existing users sign in with a passkey, then add more device credentials from `/dashboard`.
- The last remaining passkey cannot be deleted, which prevents account lockout.

## Production notes

- Set `BETTER_AUTH_URL` to your real HTTPS origin.
- Use a strong `BETTER_AUTH_SECRET`.
- Run `bun run build && bun run start` behind HTTPS so platform passkeys work correctly.
