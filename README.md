# AWP Project: Flagz

Flagz is a small game to learn the flags of the world. You pick some continents and a number of questions, then find the country of each flag among four choices. Every country you find is saved to your profile, and a page lets you browse all the countries.

We made it as a group of three for the AWP course.

## Running the project

You need **Node.js** (22.18 or newer) and **MySQL**.

### 1. Database

The SQL scripts are in `backend/database`. Run them in the order of their numbers:

```
1_schema.sql
2_schema_users.sql
2_seed_users.sql
3_schema_countries.sql
3_seed_countries.sql
4_schema_quizzes.sql
4_seed_quizzes.sql
```

The first one creates the `awp_assessment` database. The `seed` files add the countries, two accounts (`admin` and `user`) and a few finished quizzes, so there are stats from the start.

The countries file is already generated. To build it again from the REST Countries API, run `npm run generate:countries-seed` in `backend` (it needs a `REST_COUNTRIES_API_KEY` in `.env`).

### 2. Backend

```bash
cd backend
npm ci
cp .env.example .env
npm run dev
```

In `.env`, fill in at least the MySQL access (`DB_USER`, `DB_PASSWORD`...) and a `JWT_SECRET` of 32 characters or more. The API then runs on `http://localhost:3000`.

### 3. Frontend

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

The `.env` only holds the API address (`VITE_API_BASE_URL=http://localhost:3000/api`). The site runs on `http://localhost:5173`.

## The API

**Tech:** Node.js, Express 5, MySQL (`mysql2`), Zod to validate data, JWT for authentication, bcrypt for passwords, `express-rate-limit` to limit requests, Swagger UI for the docs.

The code is split by module (`auth`, `users`, `countries`, `quizzes`). Each module has its routes, a controller, a repository (the SQL queries) and a validation schema.

### Swagger docs

Once the backend is running, the docs are at **http://localhost:3000/api-docs**. They are written in `backend/openapi.yaml`, and the JSON version is at `/openapi.json`.

To try the protected routes, log in with `/api/auth/login`, copy the token and paste it in the **Authorize** button.

### Routes

All routes start with `/api`. Except `health`, `login` and `register`, they all need a token.

**General**

| Method | Route     | Description                                      |
| ------ | --------- | ------------------------------------------------ |
| GET    | `/health` | Tells if the API is up and the database answers. |

**Authentication**

| Method | Route            | Description                            |
| ------ | ---------------- | -------------------------------------- |
| POST   | `/auth/login`    | Logs in, returns a token and the user. |
| POST   | `/auth/register` | Creates an account.                    |

**Users**

| Method | Route        | Description                                        |
| ------ | ------------ | -------------------------------------------------- |
| GET    | `/users`     | List of users with filters (admin).                |
| GET    | `/users/:id` | One user and their stats (themselves or an admin). |
| POST   | `/users`     | Creates a user (admin).                            |
| PATCH  | `/users/:id` | Updates the profile, the password or the role.     |
| DELETE | `/users/:id` | Deletes an account, confirmed with a password.     |

An admin can't remove their own admin role, so there is always at least one admin left.

**Countries**

| Method | Route                   | Description                                                      |
| ------ | ----------------------- | ---------------------------------------------------------------- |
| GET    | `/countries`            | Paginated search (name, continent...).                           |
| GET    | `/countries/all`        | Every country at once, with the ones the user has already found. |
| GET    | `/countries/geography`  | The continents and how many countries each has.                  |
| GET    | `/countries/iso2/:code` | A country from its two-letter code (`FR`, `JP`...).              |
| GET    | `/countries/:id`        | All the details of a country.                                    |
| POST   | `/countries`            | Adds a country (admin).                                          |
| PATCH  | `/countries/:id`        | Updates a country (admin).                                       |
| DELETE | `/countries/:id`        | Deletes a country (admin).                                       |

**Quizzes**

| Method | Route                  | Description                                                            |
| ------ | ---------------------- | ---------------------------------------------------------------------- |
| POST   | `/quizzes`             | Creates a quiz (number of questions, continents, new countries first). |
| GET    | `/quizzes`             | The user's quiz history.                                               |
| GET    | `/quizzes/:id`         | One quiz with its questions and the answers given so far.              |
| POST   | `/quizzes/:id/answers` | Sends the answer to the current question, returns the correction.      |
| POST   | `/quizzes/:id/replay`  | Plays a quiz again with the same questions (the old score is kept).    |

Questions are answered in order. You can't skip ahead or change an answer.

## The frontend

**Tech:** Vue 3, Vue Router, Vite, Bootstrap 6 (alpha) for the base theme, Sass, `vue-toastification` for messages and `canvas-confetti` for right answers.

The shared styles (colors, titles, cards, buttons) are in `src/assets/styles/base.css`. Each page only adds what is specific to it.

### Pages

| Page            | Route                                    | Description                                                             |
| --------------- | ---------------------------------------- | ----------------------------------------------------------------------- |
| Login           | `/login`                                 | Log in.                                                                 |
| Register        | `/register`                              | Create an account.                                                      |
| Dashboard       | `/dashboard`                             | The player's stats and latest quizzes. `/` redirects here.              |
| New quiz        | `/quiz/setup`                            | Pick the continents, the number of questions and the mode.              |
| Question        | `/quiz/:quizId/question/:questionNumber` | One question of the current quiz.                                       |
| Results         | `/quiz/:quizId/recap`                    | The score and the correction of each question, with a button to replay. |
| Countries       | `/explore`                               | All the countries, with the ones already found.                         |
| Country         | `/countries/:id`                         | The details of a country.                                               |
| Settings        | `/settings`                              | Edit your profile or delete your account.                               |
| Admin users     | `/admin/users`                           | Manage accounts (admin).                                                |
| Admin countries | `/admin/countries`                       | Manage countries (admin).                                               |

If you are not logged in, you are sent to `/login`. Admin pages send you back to the dashboard if you are not an admin. Any other address shows a 404 page.
