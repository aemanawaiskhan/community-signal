
import os
import json

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = "gemini-3.5-flash-lite"


def get_client():
    if not API_KEY:
        raise ValueError("Gemini API key is missing from .env")

    return genai.Client(api_key=API_KEY)


def analyze_report(description: str):
    client = get_client()

    prompt = f"""
You are a multilingual community needs intelligence assistant
supporting disaster-response coordinators in South Asia.

Understand reports written in:
- English
- Urdu
- Roman Urdu
- Punjabi
- Roman Punjabi
- Mixed languages

Analyze this community report:

"{description}"

Return ONLY valid JSON with exactly these fields:

{{
    "category": "Water, Food, Medical, Shelter, Rescue, or Other",
    "urgency": "Critical, High, Medium, or Low",
    "summary": "A short summary in the same language as the report",
    "needs": ["list", "of", "required resources"]
}}

Rules:
1. Understand Roman Urdu, Punjabi, spelling variations, and mixed languages.
2. Use only information provided in the report.
3. Do not invent facts, locations, injuries, or numbers.
4. Suggest urgency based on the reported situation.
5. Critical means an immediate threat to life or safety.
6. High means an urgent need requiring prompt attention.
7. Medium means an important need without clear immediate danger.
8. Low means a non-urgent community need.
9. Keep category and urgency in English using the exact choices above.
10. Write the summary in the same language as the original report.
11. Write resource needs as a short list.
12. Do not claim that an emergency is verified.
13. Assessment is a suggestion for human review only.
14. Return valid JSON only, without Markdown code fences.
"""

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    result_text = response.text.strip()

    if result_text.startswith("```"):
        result_text = result_text.replace("```json", "")
        result_text = result_text.replace("```", "").strip()

    try:
        result = json.loads(result_text)
    except json.JSONDecodeError:
        raise ValueError("Gemini returned an invalid JSON response.")

    required_fields = ["category", "urgency", "summary", "needs"]

    for field in required_fields:
        if field not in result:
            raise ValueError(
                f"Gemini response is missing the {field} field."
            )

    allowed_categories = [
        "Water", "Food", "Medical", "Shelter", "Rescue", "Other"
    ]

    allowed_urgencies = [
        "Critical", "High", "Medium", "Low"
    ]

    if result["category"] not in allowed_categories:
        result["category"] = "Other"

    if result["urgency"] not in allowed_urgencies:
        result["urgency"] = "Medium"

    if not isinstance(result["needs"], list):
        result["needs"] = []

    return result


def transcribe_audio(
    audio_bytes: bytes,
    mime_type: str,
    language: str = "Auto-detect"
):
    if not audio_bytes:
        raise ValueError("No audio data received.")

    mime_type = mime_type.split(";")[0].lower()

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

    if mime_type not in allowed_types:
        raise ValueError(f"Unsupported audio format: {mime_type}")

    client = get_client()

    prompt = f"""
You are an accurate multilingual speech-to-text system.

Listen to the attached audio and transcribe the actual spoken words.

Language preference: {language}

The speaker may use:
- English
- Urdu
- Roman Urdu
- Punjabi
- Roman Punjabi
- Mixed languages

Instructions:
1. Transcribe the words actually spoken.
2. Preserve the original language and script where possible.
3. Do not translate or summarize.
4. Do not describe the audio.
5. Do not return timestamps, durations, or timecodes.
6. Never return values such as 00:01 or 00:00.
7. If speech is audible, return the spoken words.
8. If there is genuinely no speech, return [NO_SPEECH].
9. Return only the transcription text.
"""

    audio_part = types.Part.from_bytes(
        data=audio_bytes,
        mime_type=mime_type
    )

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=[prompt, audio_part],
        config=types.GenerateContentConfig(
            temperature=0
        )
    )

    transcript = (response.text or "").strip()

    if not transcript or transcript == "[NO_SPEECH]":
        raise ValueError(
            "No speech detected. Please record again."
        )

    if transcript in ("00:01", "00:00"):
        raise ValueError(
            "Gemini returned a timestamp instead of speech. "
            "Please try recording again."
        )

    return transcript
