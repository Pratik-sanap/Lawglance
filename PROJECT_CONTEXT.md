PROJECT: Indian-law research assistant (college major project).

STACK: existing HTML/CSS/JS frontend, FastAPI backend, Chroma, Gemini for answers. Keys only in .env.

FEATURES: chat with citations, research, browse, agreement review, lawyer registration.

FOLDERS: frontend/ backend/ data/ tests/

RULES:
- Change only what the task needs. List files before editing.
- Never delete files or run destructive git commands.
- Follow the API formats below exactly.
- Never invent laws, citations, statistics or lawyers.
- Keep code simple and explain it in plain language.

API:
GET /api/health -> {"ok": true}
POST /api/chat {"question": str}-> {"status": "answered"|"unsupported"|"retrieval_only", "answer": str, "citations": [{"document_id","title","section","passage"}]}
GET /api/search?q=&kind=act|case&year=-> {"results": [{"id","title","kind","year","snippet"}]}
GET /api/documents-> {"documents": [{"id","title","kind","year","source_url"}]}
GET /api/documents/{id}-> {"id","title","kind","year","source_url","text"}
GET /api/stats -> {"acts": int, "cases": int}
POST /api/agreements/review (PDF file)-> {"findings": [{"clause","concern", "severity": "low"|"medium"|"high"|"unchecked", "citations": [same as chat]}]}
POST /api/lawyers {"name","email","city","practice_area", "bar_enrolment_no"} -> {"id","status": "unverified"}
ERRORS: {"error": str} with a suitable HTTP status