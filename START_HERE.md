# Sehat Saathi — integration starter

Your original Figma/React UI is retained. The new `backend/` folder contains a working FastAPI health endpoint, a database-backed case-create endpoint (after setup), and an explicit model-unavailable endpoint. It **does not** implement medical predictions yet.

## Run frontend
Install Node.js and run `npm install` then `npm run dev` from project root.

## Run backend
From `backend/`, create a Python virtual environment, install `pip install -r requirements.txt`, then run `uvicorn main:app --reload --port 8000`.
Visit http://localhost:8000/docs and http://localhost:8000/api/health.

## Supabase setup
Create a Supabase project and run `backend/schema.sql` in SQL editor. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as **backend-only** environment variables. Never put the service-role key in Vite `VITE_` variables, the frontend, or GitHub. Do not use real patient information. The sample table is for synthetic/de-identified hackathon records only; add authentication, authorization and access controls before any real-world use.

## Next steps
1. Wire the existing upload and patient forms to API calls.
2. Implement secure file storage and patient-specific authorization.
3. Prepare a legally usable de-identified chest X-ray dataset with patient-level train/test split.
4. Train/evaluate image-only and clinical-only baselines, then fusion model; report real metrics.
5. Implement heatmaps, uncertainty and missing-information flags; do not show placeholder predictions as real.
6. Deploy frontend and backend and test both links; publish source without secrets.

This is a research-only prototype, not a medical diagnostic tool.
