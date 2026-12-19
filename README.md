# Member-Management-System-Frontend

**Team:** Code Warrior (6 Members)  
**Project:** P6. Member Management System  
**Courses:** Software Component Design (SWEG5107) & Software Configuration Management (SCM)  
**Stack:** React 18 · Vite · TypeScript · Tailwind CSS · Nginx (Docker)  
**Tools:** GitHub & Figma

Web UI for the complete membership lifecycle—login & RBAC, online registration with digital QR ID card, approval workflows, plans & renewal reminders, sandbox fee payments, notifications, and PDF/Excel reports.

> **New teammate?** Read the **[Collaboration Guide (CONTRIBUTING.md)](./CONTRIBUTING.md)** before creating your branch.

---

## Feature-Based Project Structure

```text
Member-Management-System-Frontend/
├── src/
│   ├── shared/
│   │   └── components/Layout.tsx          # Shared navy sidebar & top header bar
│   ├── features/
│   │   ├── auth/                          # M1 — Login, RBAC, AuthContext (implemented)
│   │   ├── registration/                  # M2 — Registration & QR ID Card
│   │   ├── approvals/                     # M3 — Dashboard & Approval Queue
│   │   ├── plans-fees/                    # M4 — Plans, Fees & Invoices
│   │   ├── payments/                      # M5 — Sandbox Checkout & Receipts
│   │   └── notifications-reports/         # M6 — Notifications & Reports
│   ├── App.tsx
│   └── main.tsx
├── Dockerfile                             # Multi-stage Vite build -> Nginx
├── nginx.conf
├── CONTRIBUTING.md
└── README.md
```

---

## Quick Start

### Local Development
```bash
npm install
npm run dev
```
Open **`http://localhost:5173`**

*(Default backend Auth API URL: `http://localhost:3001`. Override with `VITE_AUTH_API_URL` in `.env`.)*

### Production Build Check
```bash
npm run build
```

### Docker Build & Run
```bash
docker build -t cw-mms-frontend .
docker run -p 8080:80 cw-mms-frontend
```
Open **`http://localhost:8080`**

---

## Demo Login (Synthetic Data)
With `Member-Management-System-Backend` running:
- **Admin:** `admin@codewarrior.org` / `Warrior@2026`
- **Finance:** `finance@codewarrior.org` / `Warrior@2026`
- **Member:** `member@codewarrior.org` / `Warrior@2026`

---

## Related Repository
- **Backend:** `Member-Management-System-Backend` (NestJS + TypeScript + PostgreSQL 16 + Docker Compose)
