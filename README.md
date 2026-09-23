# AWP Assessment Platform

## Dockerisation

Le projet propose deux stacks Docker séparées :
- `docker-compose.dev.yml` pour le développement (hot-reload front/back, Postgres, Swagger UI)
- `docker-compose.prod.yml` pour la production (reverse proxy Nginx, services internes non exposés)

### 1) Préparation

1. Copier le fichier d'environnement :
   ```bash
   cp .env.example .env
   ```
2. En développement, adapter au besoin `POSTGRES_PASSWORD` et `DATABASE_PASSWORD`.
3. En production, créer le secret DB (non versionné) :
   ```bash
   mkdir -p secrets
   printf 'votre_mot_de_passe_db' > secrets/db_password.txt
   chmod 600 secrets/db_password.txt
   ```

### 2) Développement

```bash
docker compose -f docker-compose.dev.yml up --build
```

Services exposés :
- Frontend Vite: `http://localhost:${FRONTEND_PORT}`
- Backend API: `http://localhost:${BACKEND_PORT}`
- Documentation (Swagger UI): `http://localhost:${DOCS_PORT}`
- PostgreSQL: `localhost:5432`

Initialisation DB automatique au premier démarrage du volume:
- `backend/database/schema.sql`
- `backend/database/seed.sql`

### 3) Production

```bash
docker compose --env-file .env -f docker-compose.prod.yml up --build -d
```

Exposition réseau :
- **Seul Nginx est exposé** (`HTTP_PORT`, par défaut `80`)
- Backend, docs et PostgreSQL restent internes (pas de ports publiés)

Routage Nginx :
- `/` → frontend statique
- `/api` → backend Node.js
- `/docs` → Swagger UI

Secrets:
- Le mot de passe DB est injecté via Docker secret (`db_password`)
- `POSTGRES_PASSWORD_FILE` et `DATABASE_PASSWORD_FILE` sont utilisés côté conteneurs

### 4) Arrêt

```bash
docker compose -f docker-compose.dev.yml down
# ou
docker compose -f docker-compose.prod.yml down
```
