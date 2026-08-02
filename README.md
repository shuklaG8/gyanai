# GyanAI

GyanAI is a full-stack AI assistant platform built with a microservices backend and a React frontend.
It supports multi-conversation chat, agent routing, artifact generation, file-assisted AI workflows, and billing/credits.

## What This Project Does

- Authenticates users with Firebase login and server-side session cookies
- Stores and restores chat conversations and messages
- Routes prompts to specialized AI agents (chat, coding, PDF, PPT, search, vision, image analysis)
- Generates downloadable artifacts (code files, PDFs, PPTs, images)
- Enforces per-agent usage limits and credit deduction

## High-Level Architecture

- Frontend: React + Vite + Redux UI for chat, sidebar, artifacts, billing actions
- Gateway: API entry point that validates session and proxies requests to internal services
- Auth service: login, logout, user session state, plan and credit updates
- Chat service: conversation/message persistence
- Agent service: AI orchestration, tool use, generation flows, artifact outputs
- Billing service: payment and plan operations
- Redis: session cache and agent rate-limiting counters

## Backend Service Responsibilities

### Gateway (backend/gateway)

- Public-facing API layer
- Applies auth protection to private routes
- Injects user headers (x-user-id, x-user-email, x-user-avatar) to downstream services
- Proxies:
  - /api/v1/auth -> auth service
  - /api/v1/chat -> chat service (protected)
  - /api/v1/agent -> agent service (protected)
  - /api/v1/billing -> billing service (protected)
  - /api/v1/me -> current user endpoint (protected)

### Auth Service (backend/services/auth)

- Verifies Firebase ID token
- Creates/fetches user records
- Creates Redis-backed session cookie
- Handles logout and session cleanup
- Updates user plan/credits and syncs session cache

### Chat Service (backend/services/chat)

- Creates conversations
- Returns conversation list
- Saves and fetches messages by conversation
- Stores assistant output metadata/artifacts references

### Agent Service (backend/services/agent)

- Entry route: chat with optional file upload
- Orchestrates graph-based routing and execution
- Agents include:
  - chat agent (general assistant)
  - coding agent (code generation/review/explanation/debug)
  - pdf agent (document generation)
  - pdfRag agent (question answering from uploaded PDF)
  - ppt agent (presentation generation)
  - search agent (web-assisted context)
  - vision agent (image generation)
  - image analyzer (uploaded image understanding)
- Uses Redis-based per-agent rate limits
- Deducts credits after successful workloads
- Uploads generated files to S3 and returns temporary download URLs

### Billing Service (backend/services/billing)

- Payment and subscription-related operations
- Integrates Razorpay config/models/controllers

## Frontend Responsibilities

Frontend lives in frontend and provides:

- Authentication gating and current-user restore
- Sidebar with conversation creation/selection
- Chat area and message rendering
- Chat input with agent picker and file attachment support
- Artifact viewing panel for generated outputs
- Redux slices for user, conversation, and message state

## Request Flow (Typical Chat)

1. User signs in from frontend.
2. Auth service verifies Firebase token and sets session cookie.
3. Frontend sends chat request to gateway.
4. Gateway validates session in Redis and forwards user headers.
5. Agent service runs routing + selected agent logic.
6. Agent service stores conversation memory and pushes messages to chat service.
7. Response returns to frontend with answer/images/artifacts.
8. Frontend renders assistant output and artifact panel.

## Technology Stack

- Frontend: React 19, Vite, Redux Toolkit, Tailwind, Axios
- Backend: Node.js, Express 5, Mongoose
- AI/Orchestration: LangChain, LangGraph, provider adapters (Google/Groq/OpenAI/OpenRouter)
- Storage and Infra: Redis, MongoDB, AWS S3
- Auth and Billing: Firebase Admin, Razorpay

## Local Setup

### Prerequisites

- Node.js (LTS recommended)
- Redis (or docker-compose from backend)
- MongoDB
- Firebase service account for auth service
- Required API keys for AI providers and Tavily/S3/Razorpay

### Install Dependencies

Install in each app folder:

- backend/gateway
- backend/services/auth
- backend/services/chat
- backend/services/agent
- backend/services/billing
- frontend

### Start Redis

From backend:

- docker compose up -d

### Run Services

Start each service in its folder (usually with npm run dev):

- gateway
- auth
- chat
- agent
- billing

Start frontend in frontend:

- npm run dev

## Environment Variables

Each backend service expects its own .env file.
Important values include:

- PORT
- FRONTEND_URL (gateway)
- AUTH_SERVICE, CHAT_SERVICE, AGENT_SERVICE, BILLING_SERVICE (gateway proxy targets)
- REDIS_URL
- MongoDB connection URI per service
- Firebase admin credentials setup (auth)
- AI provider keys (agent)
- AWS S3 credentials/bucket (agent)
- Razorpay keys (billing)

## Notes

- This codebase is organized as independent services, so ensure all required services are running before end-to-end testing.
- Rate limiting is implemented in the agent service per user and per agent type.
- Session validity depends on Redis availability.
