# IN4 Web

The browser frontend for IN4. This project uses React, Vite, JavaScript, regular CSS, and the existing FastAPI backend in `../in4-backend`.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_API_URL` to the backend URL. Local development uses `http://localhost:8000`.
3. Start the frontend with `npm install` and `npm run dev`.

## Deploy to Vercel

Import the repository into Vercel and set the project Root Directory to
`in4-web` when deploying from the repository root. The included `vercel.json`
configures Vite with:

- Build command: `npm run build`
- Output directory: `dist`
- SPA fallback: all routes are rewritten to `index.html`

Add the `VITE_API_URL` environment variable in Vercel with the public URL of
the deployed backend, for example `https://in4-backend.onrender.com`. Because
Vite embeds this value at build time, trigger a new deployment after changing
it.

The frontend sends requests to `${VITE_API_URL}/api`.

## Current API integration

- `src/api/client.js` contains the shared Axios client, bearer-token handling, refresh-token retry, and API methods.
- `src/context/AuthContext.jsx` restores the logged-in user from `/api/auth/profile/`.
- Articles use `/api/articles/` and `/api/articles/{slug}/`.
- Experts use `/api/experts/` and `/api/experts/{slug}/`.
- Reading history uses `/api/engagements/history/record/`.

## Current routes

- `/` home page
- `/articles` article search and listing
- `/articles/:slug` article detail
- `/experts` expert directory and search
- `/experts/:slug` public expert profile
- `/login` and `/register` authentication
- `/dashboard` signed-in user area

## Next implementation steps

1. Add category filters and pagination to article and expert listings.
2. Add saved articles and reading history to the dashboard.
3. Add comments and conversations from `/api/community/`.
4. Add expert applications, document upload, and M-Pesa verification.
5. Add expert article drafts, autosave, publishing, and staff review screens.
