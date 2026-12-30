# LawGlance

LawGlance is a college project for Indian-law research. The repository contains a static HTML/CSS/JavaScript frontend and a separate Streamlit chat app.

## Repository layout

- `frontend/` - Static page structure, styles, and client-side interactions
- `app.py` - Streamlit chat interface
- `config.toml` - Theme configuration
- `backend/`, `data/`, `tests/` - Directories for backend, data, and tests
- `PROJECT_CONTEXT.md` - Project goals and intended API formats

The static frontend is an informational interface for legal research, agreement intelligence, and lawyer registration. Its JavaScript interactions are client-side only and do not call a backend yet.

## Run the static frontend

Open `frontend/index.html` in a browser, or serve the folder locally:

```powershell
python -m http.server 8000 --directory frontend
```

Then visit `http://localhost:8000`.

## Run the Streamlit chat app

With Streamlit and `python-dotenv` installed, run:

```powershell
streamlit run app.py
```

If the optional `backend.retrieval` module is unavailable, the chat app uses a demo response. The API formats in `PROJECT_CONTEXT.md` describe the intended project interface; the current `backend/` directory is a placeholder.
