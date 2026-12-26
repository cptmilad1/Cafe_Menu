# Cafe Menu

A full-stack cafe menu application with a React frontend and an Express/PostgreSQL backend.

## Technology

- **Frontend:** React 19, Vite 8, Tailwind CSS 4, Zustand, React Hook Form, and GSAP.
- **Backend:** Node.js, Express 5, PostgreSQL, Socket.IO, JWT, bcryptjs, Zod, Helmet, and CORS.
- **Database:** schema and base data maintained under `database/`.

## Repository structure

- `frontend/` - React client.
- `backend/` - API server.
- `database/` - schema and base database assets.
- `docs/` - project documentation.

## Getting started

Install root dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
npm install --prefix frontend
```

Configure the backend environment using `.env.example`, then start the development services:

```bash
npm run dev
```

## Available checks

Run the configured tests:

```bash
npm test
```

Build the frontend:

```bash
npm run build --prefix frontend
```

Lint the frontend:

```bash
npm run lint --prefix frontend
```

## Security

Keep credentials in environment variables, validate and authorize every protected API operation, and avoid exposing database ports publicly. Review upload handling and authentication settings before deployment.
