# Community Signal

### AI-Powered Community Needs Intelligence

**Tagline:** Every voice matters. Every need counts.

## Overview

Community Signal is an AI-powered disaster-response support platform designed to help communities communicate their needs and help coordinators understand and prioritize incoming reports.

It transforms community-submitted reports into structured information using AI-assisted categorization and urgency suggestions.

## Problem

During disasters and emergencies, communities may struggle to communicate their needs. Reports can be scattered, difficult to organize, and challenging for response coordinators to prioritize.

## Our Solution

Community Signal provides a centralized platform where people can submit community needs and coordinators can review reports, view AI-generated insights, and verify submissions.

## Key Features

- Community emergency and needs reporting
- Anonymous report submission option
- AI-powered report categorization
- AI-generated urgency suggestions
- AI-generated report summaries
- Suggested resource needs
- Human verification and rejection of reports
- Community reports dashboard
- Interactive map with approximate city-level report locations
- Persistent storage of reports and AI analysis

## Technology Stack

**Frontend**

- React.js
- Vite
- JavaScript
- CSS
- Leaflet and React Leaflet
- Lucide React

**Backend**

- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic

**Artificial Intelligence**

- Google Gemini API

## How It Works

1. A community member submits a report.
2. The backend stores the report in the database.
3. A coordinator requests AI analysis.
4. Gemini suggests a category, urgency level, summary, and required resources.
5. The analysis is saved and displayed on the dashboard.
6. A human coordinator verifies or rejects the report.
7. Reports with recognized city locations appear on the map.

## Project Structure

```text
COMMUNITY_SIGNAL/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── ai_service.py
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
└── documentation/
```

## Running the Project Locally

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `.env` file inside `backend` and add:

```text
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```powershell
uvicorn main:app --reload
```

API documentation:

`http://127.0.0.1:8000/docs`

### Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite.

## Important Notes

- AI urgency levels are suggestions, not confirmed emergency assessments.
- Human verification is required.
- Map pins represent approximate city-centre locations, not exact incident locations.
- The current prototype does not automatically dispatch emergency services or relief resources.
- Keep API keys private and never commit `.env` files.

## Future Improvements

- Urdu and Punjabi voice-based reporting
- Image-assisted report understanding
- Duplicate report detection
- Community need and pattern analysis
- Volunteer and organization coordination
- Resource matching
- Multilingual interface
- Secure coordinator authentication

## Vision

To make community needs easier to communicate, understand, prioritize, and address through accessible technology and responsible AI.
