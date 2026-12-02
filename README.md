<div align="center">

<img src="src/assets/logo-azul-horizontal.svg" alt="EduHub 360" width="260">

# EduHub 360 · Institutional Portal for EdTech

**Production-grade, multi-role web platform built for an education services company: public news hub, client portal, editorial CMS and operations admin in one TypeScript codebase.**

[![CI](https://github.com/m4rkdevbr/eduhub-institutional-portal/actions/workflows/ci.yml/badge.svg)](https://github.com/m4rkdevbr/eduhub-institutional-portal/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express)
![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL%2016-2D3748?logo=prisma)
![BullMQ](https://img.shields.io/badge/BullMQ-Redis%207-DC382D?logo=redis&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)

[Screenshots](#screenshots) · [Features](#features) · [Architecture](#architecture) · [Security](#security) · [Run locally](#run-locally) · [Português](README.pt-BR.md)

</div>

> **About this repository.** This is the public showcase of a platform I designed and built for a real client. Brand, people, client names, media and infrastructure details were replaced with a fictional company ("Acme Educação") and demo data. The code, architecture and features are the real ones.

---

## The problem

The client sells education technology and consulting to city governments and private school networks. Their content, documents and client communication lived in e-mails, PDFs and spreadsheets. They needed:

- a credible **public site** with a news hub to win public-sector contracts,
- a **private area** where each client (a city's education department, a school network) sees only its own contracts, technical documents and alerts,
- a **CMS** so the marketing team publishes without a developer,
- an **operations admin** to track leads, newsletter, support tickets and tokenized links sent to prospects.

## Screenshots

| Public news hub | Client portal |
|---|---|
| ![Home](docs/screenshots/home.jpg) | ![Client portal](docs/screenshots/restrito.jpg) |
| **Editorial CMS** | **Operations admin** |
| ![CMS](docs/screenshots/cms.jpg) | ![Admin](docs/screenshots/admin.jpg) |

## Features

| Surface | Route | Who | Highlights |
|---|---|---|---|
| Public site | `/`, `/institucional`, `/parceiros`, `/clientes`, `/hub/:slug` | Anyone | News hub with carousel, articles and videos, SEO head per page, Instagram feed, lead capture with reCAPTCHA v3 |
| Directed access | `/acesso/:token` | Token holder | Expiring tokenized landing pages for prospects, with view tracking |
| Client portal | `/restrito` | Public managers, school teams, auditors | Contract and document repository, alerts, support tickets, evidence dashboards, per-client data isolation |
| Editorial CMS | `/cms` | Internal team | Articles, carousel, partners, clients, cases, solution matrix, media library with uploads, rich-text editor with HTML sanitization |
| Operations admin | `/admin` | Internal team | Leads, tokenized links, documents, newsletter campaigns, tickets, user and role management |
| Account flows | `/configurar-acesso`, `/esqueci-senha`, `/redefinir-senha` | All users | First-access setup with setup token, password reset by e-mail |

**In numbers:** ~16,700 lines of TypeScript · ~100 REST endpoints · 19 Prisma models · 8 roles with a permission matrix · 3 background workers.

## Architecture

```mermaid
flowchart LR
  subgraph Client["Browser"]
    SPA["React 19 SPA<br/>Vite · Tailwind 4 · TanStack Query"]
  end
  subgraph Server["VPS (Nginx + PM2)"]
    NGINX["Nginx<br/>static + reverse proxy"]
    API["Express API<br/>JWT · RBAC · Zod validation"]
    WORKER["Worker process<br/>BullMQ"]
  end
  PG[("PostgreSQL 16<br/>Prisma ORM")]
  REDIS[("Redis 7<br/>queues")]
  EXT["SMTP · Instagram Graph API · reCAPTCHA"]

  SPA --> NGINX --> API
  API --> PG
  API -- enqueue --> REDIS
  REDIS --> WORKER
  WORKER --> PG
  WORKER --> EXT
  API --> EXT
```

- **Frontend** (`src/`): React 19 + React Router 7, code-split routes with lazy retry, TanStack Query for server state, DOMPurify for user HTML, error boundary, GA4 hook.
- **API** (`api/src/`): Express with Helmet, CORS allow-list, rate limits per surface (auth, public, directed access), cookie-based auth, file uploads up to 300 MB for media.
- **Workers** (`api/src/workers/`): newsletter delivery, PDF generation for technical reports, and scheduled jobs (Instagram sync, scheduled publishing), all on BullMQ.
- **Data** (`api/prisma/`): 19 models, versioned migrations, idempotent seed with demo data.
- **Deploy**: Nginx config in `nginx/`, two PM2 apps (API + worker) in `ecosystem.config.cjs`, Postgres + Redis via `docker-compose.yml`.

## Security

- **Short-lived access token + rotating refresh token** in `httpOnly`, `sameSite=strict` cookies. Refresh tokens are stored hashed (SHA-256), grouped in families, and a reused token revokes the whole family.
- **RBAC**: 3 client roles and 5 internal roles mapped to granular permissions (`cms.escrever`, `links.gerenciar`, ...), enforced on the API and mirrored in the UI.
- **Tenant isolation**: client users only reach documents and notifications of their own client account.
- **Hardening**: Helmet headers, CORS allow-list, rate limiting, reCAPTCHA v3 on public forms, HTML sanitized on write, setup token required for first-access in production.
- **Automated checks in CI**: typecheck, builds, RBAC matrix test, refresh-rotation test and an 11-point security smoke test run against the live API with Postgres and Redis services.

## Run locally

Requirements: Node 22, Docker.

```bash
docker compose up -d                       # PostgreSQL 16 + Redis 7
cd api && cp .env.example .env && npm install
npx prisma migrate deploy && npm run db:seed
npm run dev                                # API on :5000
# new terminal, project root
npm install && npm run dev:front           # web on :4173
```

Demo accounts (password `demo2024`):

| Role | E-mail |
|---|---|
| Internal team (CMS + Admin) | `admin@acme-educacao.example` |
| Public manager (client portal) | `gestor.educacao@municipio-exemplo.mg.gov.br` |

Optional: `npm run dev:worker` for queues; `npm run ci` runs typecheck, security smoke, refresh test and builds.

## Project structure

```
src/                 React app (pages, components, cms/, admin/, hub/, hooks, context)
api/src/routes/      public, auth, restrito, admin, adminUsuarios
api/src/lib/         jwt, refreshSession, permissoes, sanitizeHtml, email, queues, pdf
api/src/workers/     newsletter, pdf and schedule workers
api/prisma/          schema, migrations, seed
nginx/               reverse proxy example
scripts/             security smoke test, dev helpers
```

## My role

I was the only engineer: requirements with the client, UX, frontend, API, data model, security, CI and deployment on a VPS. The platform is deployed on a VPS and used by the client.

## Author

**Fábio Marques**, Full-Stack & AI Engineer · [LinkedIn](https://www.linkedin.com/in/m4rkdev/) · [GitHub](https://github.com/m4rkdevbr)
