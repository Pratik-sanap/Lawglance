from typing import Literal, Optional

from fastapi import FastAPI, File, HTTPException, Query, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field
from starlette.exceptions import HTTPException as StarletteHTTPException


class HealthResponse(BaseModel):
    ok: bool


class Citation(BaseModel):
    document_id: str
    title: str
    section: str
    passage: str


class ChatRequest(BaseModel):
    question: str = Field(min_length=1)


class ChatResponse(BaseModel):
    status: Literal["answered", "unsupported", "retrieval_only"]
    answer: str
    citations: list[Citation]


class SearchResult(BaseModel):
    id: str
    title: str
    kind: Literal["act", "case"]
    year: int
    snippet: str


class SearchResponse(BaseModel):
    results: list[SearchResult]


class DocumentSummary(BaseModel):
    id: str
    title: str
    kind: Literal["act", "case"]
    year: int
    source_url: str


class DocumentListResponse(BaseModel):
    documents: list[DocumentSummary]


class DocumentDetail(DocumentSummary):
    text: str


class StatsResponse(BaseModel):
    acts: int
    cases: int


class AgreementFinding(BaseModel):
    clause: str
    concern: str
    severity: Literal["low", "medium", "high", "unchecked"]
    citations: list[Citation]


class AgreementReviewResponse(BaseModel):
    findings: list[AgreementFinding]


class LawyerRegistrationRequest(BaseModel):
    name: str = Field(min_length=1)
    email: EmailStr
    city: str = Field(min_length=1)
    practice_area: str = Field(min_length=1)
    bar_enrolment_no: str = Field(min_length=1)


class LawyerRegistrationResponse(BaseModel):
    id: str
    status: Literal["unverified"]


class ErrorResponse(BaseModel):
    error: str


_FAKE_CITATION = Citation(
    document_id="FAKE-DEMO-DOC-001",
    title="FAKE DEMO: placeholder source (not a legal authority)",
    section="FAKE placeholder section",
    passage="FAKE DATA: placeholder only; no legal text or citation is provided.",
)

_FAKE_SEARCH_RESULTS = [
    SearchResult(
        id="FAKE-CASE-001",
        title="FAKE DEMO: sample case record (not a real judgment)",
        kind="case",
        year=0,
        snippet="FAKE DATA: placeholder only; not a case or legal authority.",
    ),
    SearchResult(
        id="FAKE-ACT-001",
        title="FAKE DEMO: sample act record (not a real statute)",
        kind="act",
        year=0,
        snippet="FAKE DATA: placeholder only; not a law or legal authority.",
    ),
]

_FAKE_DOCUMENTS = [
    DocumentDetail(
        id="FAKE-CASE-001",
        title="FAKE DEMO: sample case record (not a real judgment)",
        kind="case",
        year=0,
        source_url="",
        text="FAKE DATA: placeholder only; no judgment text is provided.",
    ),
    DocumentDetail(
        id="FAKE-ACT-001",
        title="FAKE DEMO: sample act record (not a real statute)",
        kind="act",
        year=0,
        source_url="",
        text="FAKE DATA: placeholder only; no statute text is provided.",
    ),
]

_LOCAL_FRONTEND_ORIGINS = [
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
]

app = FastAPI(title="LawGlance Mock API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_LOCAL_FRONTEND_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
    expose_headers=["X-Lawglance-Data-Label"],
)


@app.middleware("http")
async def label_mock_responses(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Lawglance-Data-Label"] = "FAKE / DEMO"
    return response


@app.exception_handler(RequestValidationError)
async def handle_validation_error(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"error": "Request validation failed."},
    )


@app.exception_handler(StarletteHTTPException)
async def handle_http_error(
    request: Request, exc: StarletteHTTPException
) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": str(exc.detail)},
        headers=exc.headers,
    )


@app.get("/api/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(ok=True)


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    return ChatResponse(
        status="retrieval_only",
        answer=(
            "FAKE DEMO RESPONSE: this mock API does not answer legal questions. "
            "No legal advice or real legal source is provided."
        ),
        citations=[_FAKE_CITATION],
    )


@app.get("/api/search", response_model=SearchResponse)
def search(
    q: str = Query(default="", max_length=300),
    kind: Optional[Literal["act", "case"]] = None,
    year: Optional[int] = None,
) -> SearchResponse:
    query = q.strip().casefold()
    results = [
        result
        for result in _FAKE_SEARCH_RESULTS
        if (not query or query in f"{result.id} {result.title} {result.snippet}".casefold())
        and (kind is None or result.kind == kind)
        and (year is None or result.year == year)
    ]
    return SearchResponse(results=results)


@app.get("/api/documents", response_model=DocumentListResponse)
def list_documents() -> DocumentListResponse:
    return DocumentListResponse(
        documents=[
            DocumentSummary(
                id=document.id,
                title=document.title,
                kind=document.kind,
                year=document.year,
                source_url=document.source_url,
            )
            for document in _FAKE_DOCUMENTS
        ]
    )


@app.get("/api/documents/{document_id}", response_model=DocumentDetail)
def get_document(document_id: str) -> DocumentDetail:
    for document in _FAKE_DOCUMENTS:
        if document.id == document_id:
            return document
    raise HTTPException(status_code=404, detail="Document not found.")


@app.get("/api/stats", response_model=StatsResponse)
def stats() -> StatsResponse:
    return StatsResponse(
        acts=sum(document.kind == "act" for document in _FAKE_DOCUMENTS),
        cases=sum(document.kind == "case" for document in _FAKE_DOCUMENTS),
    )


@app.post(
    "/api/agreements/review",
    response_model=AgreementReviewResponse,
)
def review_agreement(document: UploadFile = File(...)) -> AgreementReviewResponse:
    if not document.filename or not document.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="A PDF file is required.")
    return AgreementReviewResponse(
        findings=[
            AgreementFinding(
                clause="FAKE DATA: no clause was extracted.",
                concern=(
                    "FAKE DEMO finding only; this app does not read or assess "
                    "the uploaded PDF."
                ),
                severity="unchecked",
                citations=[],
            )
        ]
    )


@app.post("/api/lawyers", response_model=LawyerRegistrationResponse)
def register_lawyer(
    request: LawyerRegistrationRequest,
) -> LawyerRegistrationResponse:
    return LawyerRegistrationResponse(
        id="FAKE-LAWYER-DEMO-001",
        status="unverified",
    )
