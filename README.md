# AWP Assessment Platform

## Démarrage

1. Copier les variables d'environnement :
   ```bash
   cp .env.example .env
   ```
2. Lancer la stack complète :
   ```bash
   docker compose up --build
   ```
3. Ouvrir l'application :
   - `http://localhost`
   - Swagger (servi par Express) : `http://localhost/api-docs`

## Architecture Docker

- `nginx` (seul service exposé en `80`) -> reverse proxy
- `frontend` (Vue + Vite, hot reload)
- `backend` (Express + Prisma, hot reload)
- `db` (PostgreSQL)

Routage :
- `nginx` -> `frontend`
- `nginx` -> `backend` (`/api/*` et `/api-docs`)
- `backend` -> `db` (hostname Docker : `db`)

## Notes

- Les appels frontend vers l'API utilisent des URLs relatives (`/api/...`).
- Un volume persistant est prévu pour PostgreSQL.
- Un volume persistant est prévu pour les uploads (`backend/fixtures/uploads`).
- Le schéma Prisma est initialisé sans tables métier.
