[English](README.md) | [ภาษาไทย](README.th.md)

# sec-scan-hub

Self-hosted web vulnerability scanning and Thai-localized reporting portal powered by **OWASP ZAP**, built for internal organizational security assessment.

> [!IMPORTANT]
> **For Authorized Security Testing Only**  
> This tool is designed exclusively for scanning web applications and internal systems that your organization owns or has explicit written authorization to test.

---

## Overview

Many open-source DAST dashboards are complex and English-only, making it difficult for non-security teams, developers, and management in Thai organizations to read and act on vulnerability reports.

**sec-scan-hub** bridges that gap by wrapping the **OWASP ZAP** engine (running locally in headless/daemon mode via internal API) behind a clean web portal with:
- Simplified scan workflows tailored for internal IT and Dev teams
- **Thai-localized vulnerability summaries** (blending clear Thai explanations with standard technical terms)
- Strict **Target Allowlist** controls to prevent unauthorized scanning

---

## Architecture (High-Level)

```text
[ Web Frontend ]  <--->  [ Backend API & Allowlist ]  <--->  [ OWASP ZAP (Daemon/API) ]
                                    |
                                    v
                            [ Database & Reports ]
```

All components run **self-hosted** within your organization's local machine or private network—scan data and vulnerability reports never leave your environment.

---

## Getting Started

### Prerequisites
- **Docker Desktop** (runs PostgreSQL 16 and OWASP ZAP automatically)
- **Node.js** (runs NestJS backend and Next.js frontend)

### First-Time Setup
```powershell
# 1. Clone the repository
git clone https://github.com/Yusura67/sec-scan-hub.git
cd sec-scan-hub

# 2. Create local environment file and update secrets
copy .env.example .env

# 3. Install dependencies
npm --prefix backend install
npm --prefix frontend install

# 4. Start PostgreSQL & OWASP ZAP in Docker and apply DB migrations
npm run docker:up
cd backend
npx prisma migrate deploy
npx prisma generate
cd ..
```

### Running Locally
Open two terminals at the project root:
```powershell
# Terminal 1 — Backend API (http://localhost:4000/api)
npm run dev:backend

# Terminal 2 — Frontend Dashboard (http://localhost:3000)
npm run dev:frontend
```

> [!TIP]
> When scanning a web app running on your host machine from Dockerized OWASP ZAP, register `http://host.docker.internal:<port>` in the Target Allowlist instead of `http://localhost:<port>`.

---

## Project Status

**In Development (MVP Core Ready)**
- Implemented: Target Allowlist (`targets` with SSRF validation), OWASP ZAP API client & Thai alert mapper (`zap`), Scan orchestration & paginated findings API (`scans`), and Next.js Dashboard UI.
- Planned: Authentication & RBAC (`auth`) for multi-user organizational deployment, and report export (CSV / HTML).

---

## License & Credits

- Powered by [OWASP ZAP](https://www.zaproxy.org/) (Apache License 2.0)
- License: *TBD (e.g., MIT / Apache-2.0)*
