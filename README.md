# Confer

<p align="center">
<img alt="Python" src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge" />
  <img alt="React" src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge" />
</p>

<p align="center">
  <strong>A multi-agent conference planning platform that coordinates venue, speaker, sponsor, pricing, ticketing, operations, and GTM workflows.</strong>
</p>

Confer models conference planning as a coordinated system rather than a collection of disconnected checklists. It combines specialized planning modules, live frontend workflows, persistence, search tooling, and report generation into an end-to-end event intelligence platform.

## Core Capabilities

- Coordinates specialized planning modules for core conference workstreams.
- Streams planning progress through websocket-enabled backend routes.
- Combines search, venue discovery, caching, and persistence services.
- Provides a React dashboard for conference planning and decision review.

## Technical Architecture

The backend uses FastAPI with separated planning modules, service clients, websocket routing, and shared schemas. The frontend uses Vite, React, Zustand, routing, charting, and Tailwind-based UI composition.

## Architecture Diagram

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 55, "rankSpacing": 70, "curve": "basis"}, "themeVariables": {"fontSize": "16px", "fontFamily": "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"}}}%%
flowchart TD
  Planner["Conference Planner"] --> UI["React Planning Dashboard"]
  UI --> API["FastAPI Backend"]
  API --> Orchestrator["Planning Orchestrator"]
  Orchestrator --> Venue["Venue Module"]
  Orchestrator --> Speaker["Speaker Module"]
  Orchestrator --> Sponsor["Sponsor Module"]
  Orchestrator --> Pricing["Pricing Module"]
  Orchestrator --> Ops["Operations Module"]
  Orchestrator --> GTM["GTM Module"]
  API --> Services["Supabase, ChromaDB,<br/>Search, Cache"]
  Services --> UI

  classDef inputs fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2.5px;
  classDef process fill:#EDE9FE,stroke:#7C3AED,color:#4C1D95,stroke-width:2.5px;
  classDef data fill:#CCFBF1,stroke:#0D9488,color:#134E4A,stroke-width:2.5px;
  classDef agent fill:#FCE7F3,stroke:#DB2777,color:#831843,stroke-width:2.5px;
  classDef output fill:#FEF9C3,stroke:#CA8A04,color:#713F12,stroke-width:2.5px;
  class Planner inputs;
  class UI,API,Venue,Speaker,Sponsor,Ops,GTM,Services process;
  class Orchestrator,Pricing agent;
  linkStyle default stroke:#475569,stroke-width:2.5px;
```

## Technology Stack

- FastAPI backend with Pydantic models and settings.
- React and TypeScript frontend built with Vite.
- Supabase and ChromaDB service integration.
- Websocket manager for live planning updates.
- Docker and deployment descriptors for hosting workflows.

## Repository Structure

- `backend/agents` - Specialized planning modules.
- `backend/routes/conference.py` - Conference workflow API routes.
- `backend/services` - Cache, vector store, websocket, and persistence services.
- `frontend/src/App.tsx` - Frontend application shell.
- `Dockerfile` - Container build definition.
- `backend/requirements.txt` - Backend dependencies.

## Getting Started

```bash
cd backend && python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd ../frontend && npm install
```

```bash
cd backend && uvicorn main:app --reload
cd frontend && npm run dev
```

## Professional Context

This project demonstrates system design across planning automation, full-stack UI, real-time workflows, and deployable service architecture.
