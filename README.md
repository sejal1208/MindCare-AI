# MindCare AI (Full Project)

MindCare AI is a full-stack mental wellness assessment project.

- Frontend: Next.js (`mental-ai/`)
- Backend: FastAPI (`backend/`)
- Data science experiments: Jupyter notebooks (`MajorPROF.ipynb`)
- Dataset: `anxiety_depression_data.csv`

## Quick Start

## 1) Start backend

```bash
cd backend
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install and run:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## 2) Start frontend (new terminal)

```bash
cd mental-ai
npm install
```

Create env file:

```powershell
Copy-Item .env.example .env.local
```

Update `.env.local` with your Supabase values, then run:

```bash
npm run dev
```

Open `http://localhost:3000`.

## 3) Build check

From `mental-ai/`:

```bash
npm run build
```

## Notes

- Frontend calls `/api/predict`, and the API route proxies to FastAPI using `FASTAPI_URL`.
- Supabase auth/storage requires a valid project URL + anon key.
