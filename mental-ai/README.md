# MindCare AI Frontend (Next.js)

This is the frontend for the MindCare AI mental wellness project.

It connects to:

- FastAPI backend (`/predict`) for mental-health predictions
- Supabase for authentication and assessment history storage

## 1) Prerequisites

- Node.js 18+ (Node 20 recommended)
- npm
- A running FastAPI backend at `http://127.0.0.1:8000`
- A Supabase project (URL + anon key)

## 2) Install dependencies

```bash
npm install
```

## 3) Configure environment variables

Copy `.env.example` to `.env.local` and set real values:

```bash
cp .env.example .env.local
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Required variables:

- `FASTAPI_URL` (default: `http://127.0.0.1:8000`)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 4) Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 5) Production build check

```bash
npm run build
npm run start
```

## Troubleshooting

- If you see `Could not connect to prediction server`, confirm backend is running on port `8000`.
- If login/data features fail, check Supabase URL/key values in `.env.local`.
- If chart module errors appear, run `npm install` again to ensure dependencies are present.
