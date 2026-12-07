# COMMUNITY SIGNAL

## AI-Powered Community Needs Intelligence

**Project Documentation**

**Project Type:** AI-Powered Disaster Response Support Platform  
**Technology:** React, FastAPI, Python, SQLite, Google Gemini  
**Year:** 2026

---

# 1. Introduction

Community Signal is an AI-powered platform designed to help communities communicate their needs during disasters and emergencies.

The platform collects community reports and uses Artificial Intelligence to categorize needs, suggest urgency levels, generate summaries, and identify required resources.

It provides coordinators with a centralized dashboard where they can review reports, examine AI-generated suggestions, and verify or reject submissions.

# 2. Problem Statement

During emergencies and natural disasters, communities may experience difficulties communicating urgent needs.

Information can become scattered across different communication channels, making it difficult for coordinators to understand the situation and prioritize incoming reports.

There is a need for a centralized system that organizes community submissions and supports faster understanding of reported needs.

# 3. Proposed Solution

Community Signal provides a centralized reporting and intelligence platform.

Community members can submit descriptions of their needs along with location information. The system stores these reports and allows coordinators to request AI-powered analysis.

The AI generates suggested categories, urgency levels, summaries, and required resources. Coordinators can then review and verify or reject reports.

# 4. Project Objectives

- Provide a centralized platform for community reporting.
- Allow anonymous report submission.
- Organize community needs into meaningful categories.
- Generate AI-assisted urgency suggestions.
- Provide short summaries of submitted reports.
- Display reports geographically.
- Support human review and verification.
- Store reports and their AI analysis persistently.

# 5. Target Users

**Community Members:** Submit reports about local needs and emergencies.

**Relief Coordinators:** Review submitted reports and AI-generated suggestions.

**Relief Organizations:** Potential future users who can coordinate resources and support.

# 6. Main Features

## 6.1 Community Reporting

Users can submit descriptions of community needs and provide their location. Anonymous submission is supported.

## 6.2 AI-Powered Categorization

Google Gemini analyzes submitted descriptions and suggests categories such as:

- Water
- Food
- Medical
- Shelter
- Rescue
- Other

## 6.3 Urgency Suggestions

AI suggests one of four urgency levels:

- Critical
- High
- Medium
- Low

These are recommendations and require human review.

## 6.4 AI Report Summarization

The platform generates a short summary of each analyzed report and suggests resources that may be required.

## 6.5 Human Verification

Coordinators can verify or reject reports through the dashboard.

## 6.6 Interactive Community Map

The platform displays recognized city-level report locations using an interactive map.

Map markers use AI urgency suggestions when available.

The displayed locations are approximate city centres rather than exact incident coordinates.

## 6.7 Dashboard Statistics

The dashboard displays total reports, pending verification, critical AI suggestions, verified reports, and rejected reports.

# 7. Technology Stack

| Component            | Technology        |
| -------------------- | ----------------- |
| Frontend             | React.js          |
| Development Tool     | Vite              |
| Styling              | CSS               |
| Icons                | Lucide React      |
| Interactive Map      | Leaflet           |
| Backend              | FastAPI           |
| Programming Language | Python            |
| Database             | SQLite            |
| ORM                  | SQLAlchemy        |
| Data Validation      | Pydantic          |
| AI Integration       | Google Gemini API |

# 8. System Architecture

Community Signal follows a frontend-backend architecture.

**Frontend:** Provides the reporting interface, dashboard, map, AI results, and verification controls.

**Backend:** Provides API endpoints, processes requests, communicates with the AI service, and manages database operations.

**Database:** Stores community reports and AI analysis results.

**AI Service:** Uses Google Gemini to analyze submitted descriptions and generate structured suggestions.

## 8.1 System Workflow

1. A community member submits a report.
2. React sends the report to the FastAPI backend.
3. The backend stores the report in SQLite.
4. A coordinator requests AI analysis.
5. The backend sends the report description to Gemini.
6. Gemini returns structured analysis.
7. The backend stores the analysis.
8. The dashboard displays the results.
9. A coordinator verifies or rejects the report.

# 9. Database Design

The current database contains two main models.

## 9.1 Report

Stores the original community submission.

Fields include:

- ID
- Description
- Category
- Urgency
- Location
- Image path
- Status
- Anonymous submission flag
- Creation date

## 9.2 ReportAnalysis

Stores AI-generated analysis associated with a report.

Fields include:

- ID
- Report ID
- Category
- Urgency
- Summary
- Suggested needs
- Creation date

Each report can have one associated saved analysis.

# 10. API Overview

| Method | Endpoint                     | Purpose                    |
| ------ | ---------------------------- | -------------------------- |
| GET    | `/`                          | Root endpoint              |
| GET    | `/health`                    | Health check               |
| POST   | `/reports`                   | Submit a report            |
| GET    | `/reports`                   | Retrieve reports           |
| POST   | `/reports/{id}/analyze`      | Analyze a report           |
| PATCH  | `/reports/{id}/verification` | Verify or reject a report  |
| GET    | `/reports/{id}/analysis`     | Retrieve saved AI analysis |

# 11. AI Integration

Google Gemini is integrated through the Python backend.

The AI service receives a report description and returns structured JSON containing:

- Suggested category
- Suggested urgency
- Short summary
- Required resources

The system instructs the AI not to invent facts or claim that an emergency has been verified.

AI results are decision-support suggestions and do not replace human judgment.

# 12. Security and Responsible AI

- API keys are stored in an environment file.
- The `.env` file is excluded through Git ignore rules.
- AI-generated urgency levels are not treated as confirmed emergency assessments.
- Human verification is required before a report is treated as verified.
- Approximate map locations are clearly distinguished from exact incident locations.

# 13. Current Project Limitations

The current prototype focuses on text-based reporting and AI-assisted analysis.

The following capabilities are planned but not yet implemented:

- Urdu and Punjabi voice reporting.
- Image-assisted report analysis.
- Automatic duplicate report detection.
- Volunteer and organization accounts.
- Resource matching.
- Automated emergency notifications.
- Secure coordinator authentication.

# 14. Future Enhancements

Future development can introduce multilingual voice reporting, image analysis, duplicate detection, community pattern analysis, volunteer coordination, resource matching, and more advanced geographic intelligence.

# 15. Conclusion

Community Signal demonstrates how Artificial Intelligence can support community reporting and disaster-response coordination.

By combining centralized reporting, AI-assisted categorization, urgency suggestions, persistent data storage, geographic visualization, and human verification, the platform aims to make community needs easier to understand and organize.

**Every voice matters. Every need counts. Every response starts with listening.**
