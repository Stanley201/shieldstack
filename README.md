# ShieldStack VaaS

Automated VAPT-as-a-Service platform for fintech startups — built from the [PRD](../docs/PRD-VaaS-Fintech-Platform.md).

## Stack

| Layer | Tech |
|-------|------|
| **Frontend** | Next.js 15, React 19, Tailwind CSS 4, Recharts |
| **Backend** | Fastify 5, Node.js 22 |
| **Shared** | TypeScript types + interactive dummy data store |
| **Data** | In-memory (MVP demo) — mirrors PostgreSQL schema from PRD |

## Quick Start

```bash
# Install dependencies
npm install

# Build shared package
npm run build -w @shieldstack/shared

# Run API + Web concurrently
npm run dev
```

- **Web UI:** http://localhost:3000
- **API:** http://localhost:4000
- **Onboarding:** http://localhost:3000/onboarding

## Demo Tenant

**PayFlow Africa** (Growth plan) — Nigerian payment gateway with realistic findings mapped to OWASP, PCI-DSS, ISO 27001, and NDPR.

## Interactive Features

- Launch scans, add assets, run discovery jobs
- Filter findings, update status, create Jira tickets
- Generate compliance reports with framework selection
- Connect integrations (GitHub, Slack, Jira, AWS, GCP)
- MSSP sub-tenant management
- Full audit log trail

## Project Structure

```
shieldstack-vaas/
├── apps/
│   ├── api/          # Fastify REST API (PRD v1 endpoints)
│   └── web/          # Next.js dashboard
├── packages/
│   └── shared/       # Types + mock data
└── docs/             # PRD document
```

## API Endpoints

See PRD § Backend API — all `/v1/*` routes implemented with in-memory store.

## License

Proprietary — MVP demo build.
