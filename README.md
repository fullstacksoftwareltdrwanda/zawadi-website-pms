# ZAWADI HOMES

Beyond Property. Building Legacy.

## Local Development (10 lines)
```bash
cp .env.example .env
pnpm install
docker compose up -d db
pnpm payload migrate
pnpm seed
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) for the public site and [http://localhost:3000/zawa/admin](http://localhost:3000/zawa/admin) for the admin control room.
