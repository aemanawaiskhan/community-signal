
import json
import re
import os
import time
import hmac
import hashlib
import base64

from typing import Optional

from dotenv import load_dotenv
from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from pydantic import BaseModel

from ai_service import analyze_report, transcribe_audio
from database import engine, get_db
from models import Base, Report, ReportAnalysis


# Load environment variables
load_dotenv(
    dotenv_path=os.path.join(os.path.dirname(__file__), ".env"),
    override=True
)

SECRET_KEY = os.getenv("SECRET_KEY", "")
COORDINATOR_USERNAME = os.getenv("COORDINATOR_USERNAME", "")
COORDINATOR_PASSWORD = os.getenv("COORDINATOR_PASSWORD", "")

TOKEN_EXPIRY_SECONDS = 8 * 60 * 60
MAX_AUDIO_SIZE = 10 * 1024 * 1024

security = HTTPBearer(auto_error=False)


# Create database tables
Base.metadata.create_all(bind=engine)


# Initialize API
app = FastAPI(
    title="Community Signal API",
    description="AI-powered community needs intelligence platform",
    version="1.2.0"
)


# Allow frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request models
class ReportCreate(BaseModel):
    description: str
    location: Optional[str] = None
    is_anonymous: bool = True


class ReportVerification(BaseModel):
    status: str


class CoordinatorLogin(BaseModel):
    username: str
    password: str


# -----------------------------
# AUTHENTICATION FUNCTIONS
# -----------------------------

def encode_token_part(data: dict) -> str:
    raw = json.dumps(data, separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def decode_token_part(value: str) -> dict:
    padding = "=" * (-len(value) % 4)
    decoded = base64.urlsafe_b64decode(value + padding)
    return json.loads(decoded)


def create_access_token(username: str) -> str:
    if not SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="Server authentication configuration is missing."
        )

    payload = {
        "sub": username,
        "exp": int(time.time()) + TOKEN_EXPIRY_SECONDS
    }

    encoded_payload = encode_token_part(payload)

    signature = hmac.new(
        SECRET_KEY.encode(),
        encoded_payload.encode(),
        hashlib.sha256
    ).digest()

    encoded_signature = base64.urlsafe_b64encode(
        signature
    ).decode().rstrip("=")

    return f"{encoded_payload}.{encoded_signature}"


def require_coordinator(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
):
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail="Coordinator login required."
        )

    if not SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="Server authentication configuration is missing."
        )

    token = credentials.credentials

    try:
        encoded_payload, supplied_signature = token.split(".", 1)

        expected_signature = hmac.new(
            SECRET_KEY.encode(),
            encoded_payload.encode(),
            hashlib.sha256
        ).digest()

        expected_signature = base64.urlsafe_b64encode(
            expected_signature
        ).decode().rstrip("=")

        if not hmac.compare_digest(
            supplied_signature,
            expected_signature
        ):
            raise ValueError("Invalid signature")

        payload = decode_token_part(encoded_payload)

        if payload.get("sub") != COORDINATOR_USERNAME:
            raise ValueError("Invalid coordinator")

        if int(payload.get("exp", 0)) < int(time.time()):
            raise ValueError("Token expired")

        return payload["sub"]

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired coordinator session. Please log in again."
        )


# -----------------------------
# PUBLIC ENDPOINTS
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to Community Signal!",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# Transcribe an audio report using Gemini AI
@app.post("/transcribe")
def transcribe_report_audio(
    audio: UploadFile = File(...),
    language: str = Form("Auto-detect")
):
    allowed_types = {
        "audio/webm",
        "audio/ogg",
        "audio/mp4",
        "audio/mpeg",
        "audio/mp3",
        "audio/wav",
        "audio/aac",
        "audio/flac",
    }

    mime_type = (audio.content_type or "").split(";")[0].lower()

    if mime_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format. Please record using a supported browser."
        )

    try:
        audio_bytes = audio.file.read(MAX_AUDIO_SIZE + 1)

        if not audio_bytes:
            raise HTTPException(
                status_code=400,
                detail="No audio was received."
            )

        if len(audio_bytes) > MAX_AUDIO_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Audio must be smaller than 10 MB."
            )

        transcript = transcribe_audio(
            audio_bytes=audio_bytes,
            mime_type=mime_type,
            language=language
        )

        return {
            "message": "Audio transcribed successfully.",
            "transcript": transcript,
            "language": language
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Audio transcription failed. Please try again."
        )

    finally:
        audio.file.close()


# Coordinator login
@app.post("/auth/login")
def coordinator_login(login: CoordinatorLogin):

    if not all([
        SECRET_KEY,
        COORDINATOR_USERNAME,
        COORDINATOR_PASSWORD
    ]):
        raise HTTPException(
            status_code=500,
            detail="Coordinator authentication is not configured."
        )

    username_valid = hmac.compare_digest(
        login.username,
        COORDINATOR_USERNAME
    )

    password_valid = hmac.compare_digest(
        login.password,
        COORDINATOR_PASSWORD
    )

    if not username_valid or not password_valid:
        raise HTTPException(
            status_code=401,
            detail="Incorrect coordinator username or password."
        )

    token = create_access_token(login.username)

    return {
        "message": "Coordinator login successful.",
        "access_token": token,
        "token_type": "bearer",
        "expires_in": TOKEN_EXPIRY_SECONDS
    }


# Submit a community report (public)
@app.post("/reports")
def create_report(
    report: ReportCreate,
    db: Session = Depends(get_db)
):

    if not report.description.strip():
        raise HTTPException(
            status_code=400,
            detail="Report description cannot be empty."
        )

    new_report = Report(
        description=report.description,
        location=report.location,
        is_anonymous=int(report.is_anonymous)
    )

    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    return {
        "message": "Community report submitted successfully!",
        "report_id": new_report.id,
        "status": new_report.status
    }


# -----------------------------
# COORDINATOR-ONLY ENDPOINTS
# -----------------------------

# Get all community reports
@app.get("/reports")
def get_reports(
    coordinator: str = Depends(require_coordinator),
    db: Session = Depends(get_db)
):
    return db.query(Report).order_by(
        Report.created_at.desc()
    ).all()


# Normalize text for similarity comparison
def normalize_text(text: str):
    words = re.findall(
        r"\b[a-zA-Z]{3,}\b",
        text.lower()
    )

    stop_words = {
        "the", "and", "our", "for", "with", "from",
        "that", "this", "are", "was", "were", "has",
        "have", "need", "needs", "there", "their",
        "they", "people", "please"
    }

    return {
        word for word in words
        if word not in stop_words
    }


# Detect potentially similar reports
@app.get("/reports/{report_id}/similar")
def find_similar_reports(
    report_id: int,
    coordinator: str = Depends(require_coordinator),
    db: Session = Depends(get_db)
):

    report = db.query(Report).filter(
        Report.id == report_id
    ).first()

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found."
        )

    original_words = normalize_text(report.description)

    all_reports = db.query(Report).filter(
        Report.id != report_id
    ).all()

    similar_reports = []

    for other in all_reports:

        other_words = normalize_text(other.description)

        if not original_words or not other_words:
            continue

        common_words = original_words.intersection(other_words)
        all_words = original_words.union(other_words)

        similarity = len(common_words) / len(all_words)

        same_location = (
            report.location
            and other.location
            and report.location.strip().lower()
            == other.location.strip().lower()
        )

        if same_location:
            similarity = min(similarity + 0.15, 1.0)

        if similarity >= 0.20:
            similar_reports.append({
                "report_id": other.id,
                "description": other.description,
                "location": other.location,
                "status": other.status,
                "similarity_percentage": round(
                    similarity * 100, 2
                ),
                "potential_duplicate": similarity >= 0.35
            })

    similar_reports.sort(
        key=lambda item: item["similarity_percentage"],
        reverse=True
    )

    return {
        "report_id": report_id,
        "similar_reports": similar_reports,
        "message": (
            "Potentially similar reports identified. "
            "Human review is required."
        )
    }


# Analyze report using Gemini AI
@app.post("/reports/{report_id}/analyze")
def analyze_community_report(
    report_id: int,
    coordinator: str = Depends(require_coordinator),
    db: Session = Depends(get_db)
):

    report = db.query(Report).filter(
        Report.id == report_id
    ).first()

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found."
        )

    try:
        analysis = analyze_report(report.description)

        saved_analysis = db.query(ReportAnalysis).filter(
            ReportAnalysis.report_id == report_id
        ).first()

        if not saved_analysis:
            saved_analysis = ReportAnalysis(
                report_id=report_id
            )
            db.add(saved_analysis)

        saved_analysis.category = analysis["category"]
        saved_analysis.urgency = analysis["urgency"]
        saved_analysis.summary = analysis["summary"]
        saved_analysis.needs = json.dumps(analysis["needs"])

        db.commit()
        db.refresh(saved_analysis)

        return {
            "message": "AI analysis completed",
            "report_id": report_id,
            "category": saved_analysis.category,
            "urgency": saved_analysis.urgency,
            "summary": saved_analysis.summary,
            "needs": analysis["needs"],
            "human_verification_required": True
        }

    except ValueError as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=502,
            detail=(
                "AI analysis failed. "
                "Check your Gemini API configuration."
            )
        )


# Verify or reject a report
@app.patch("/reports/{report_id}/verification")
def verify_report(
    report_id: int,
    verification: ReportVerification,
    coordinator: str = Depends(require_coordinator),
    db: Session = Depends(get_db)
):

    allowed_statuses = ["Verified", "Rejected"]

    if verification.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Status must be Verified or Rejected."
        )

    report = db.query(Report).filter(
        Report.id == report_id
    ).first()

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found."
        )

    report.status = verification.status

    db.commit()
    db.refresh(report)

    return {
        "message": "Report verification status updated successfully!",
        "report_id": report.id,
        "status": report.status
    }


# Get saved AI analysis
@app.get("/reports/{report_id}/analysis")
def get_report_analysis(
    report_id: int,
    coordinator: str = Depends(require_coordinator),
    db: Session = Depends(get_db)
):

    analysis = db.query(ReportAnalysis).filter(
        ReportAnalysis.report_id == report_id
    ).first()

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="AI analysis not found."
        )

    return {
        "report_id": report_id,
        "category": analysis.category,
        "urgency": analysis.urgency,
        "summary": analysis.summary,
        "needs": json.loads(analysis.needs or "[]")
    }
