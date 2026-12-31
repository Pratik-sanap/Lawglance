# LawGlance

LawGlance is a college project for Indian-law research. The repository contains a static HTML/CSS/JavaScript frontend and a separate Streamlit chat app.

## Repository layout

- `frontend/` - Static page structure, styles, and client-side interactions
- `app.py` - Streamlit chat interface
- `config.toml` - Theme configuration
- `backend/`, `data/`, `tests/` - Directories for backend, data, and tests
- `PROJECT_CONTEXT.md` - Project goals and intended API formats

The home and About pages display mock API counts. The Assistant, Agreement Intelligence, Research, Browse, and Lawyer Registration pages use the mock API and display clearly labelled fake responses or records.

## Run the static frontend

Serve the folder locally so the catalog can call the API:

```powershell
python -m http.server 5500 --directory frontend
```

Then visit `http://localhost:5500` and choose **Assistant**, **Agreement Intelligence**, **Research**, **Browse**, **Register as Lawyer**, or **About** in the shared header.

## Run the mock FastAPI backend

The backend currently returns clearly labelled FAKE / DEMO responses. It does not use a database, AI model, vector search, or persist uploaded PDFs or lawyer submissions.

In PowerShell, from the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn backend.main:app --reload
```

The API docs are available at `http://127.0.0.1:8000/docs`. The API allows browser requests from the local frontend on ports 5500 and 8000. `.env.example` is included for reference; no environment variables are required yet.

Run the endpoint contract tests with:

```powershell
python -m pytest tests/test_api.py -v
```

Run all project tests with:

```powershell
python -m pytest tests
```

## Run the Streamlit chat app

With Streamlit and `python-dotenv` installed, run:

```powershell
streamlit run app.py
```

If the optional `backend.retrieval` module is unavailable, the chat app uses a demo response. The FastAPI API formats are documented in `PROJECT_CONTEXT.md`.
