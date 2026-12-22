# Contributing Guide — Member-Management-System-Frontend

Welcome to **Team Code Warrior**'s frontend repository for **P6. Member Management System** (SWEG5107 Software Component Design & SCM).

This app uses a **feature-based folder structure** under `src/features/` so each of the 6 team members owns an isolated folder and avoids merge conflicts.

---

## 1. Feature Folder Ownership (6 Members)

| Member | Feature Folder | Pages / Scope |
|---|---|---|
| **M1** | `src/features/auth/` | Login Page, Role-Based Access Control (RBAC), `AuthContext` *(implemented)* |
| **M2** | `src/features/registration/` | Online Member Registration Form, Member Portal & Digital QR ID Card |
| **M3** | `src/features/approvals/` | Admin Overview Dashboard, Approval / Renewal / Suspension / Exit Queue |
| **M4** | `src/features/plans-fees/` | Membership Plans & Fee Tiers, Invoices & Renewal Reminders |
| **M5** | `src/features/payments/` | Sandbox Fee Checkout, Payment Receipt & Transaction History |
| **M6** | `src/features/notifications-reports/` | Notifications Center, Membership & Fee Reports (PDF / Excel export) |

Shared layout shell lives in `src/shared/components/Layout.tsx`.

---

## 2. How to Add Your Feature

1. Pull latest `main` and create a branch:
   ```bash
   git checkout main && git pull origin main
   git checkout -b feat/<your-feature>
   ```
2. Work **only inside your folder**: `src/features/<your-feature>/`
   - Put reusable UI pieces in `components/`
   - Put full page views in `pages/`
   - Export your pages from `index.ts`
3. Wrap authenticated pages with `<Layout serviceLabel="<your-service>">` from `../../../shared/components/Layout`.
4. Read the logged-in user and JWT from `useAuth()` in `src/features/auth`.
5. Register your route(s) in `src/App.tsx` (keep edits in `App.tsx` minimal to avoid conflicts) and update your sidebar link's `to` / `ready: true` in `src/shared/components/Layout.tsx`.

---

## 3. Branching, Commits & Design Rules

- **Never push directly to `main`.**
- Branch names: `feat/<feature-name>`, `cr/CR-00X-<slug>`, `fix/<feature>-<issue>`, `docs/<topic>`.
- **Conventional Commits:**
  - `feat(registration): add multi-step registration form and QR ID card`
  - `feat(reports): add PDF and Excel export filter bar`
  - `fix(payments): show sandbox warning banner on mobile`
- **Design System Consistency:**
  - Deep navy sidebar/branding: `#0B1220`
  - Primary accent: Blue `#2563EB`
  - Status pills: Emerald (Active), Amber (Pending/Due), Rose (Locked/Expired/Suspended)
  - Use `lucide-react` icons and clean 1px `#E2E8F0` borders.

---

## 4. Before Opening a Pull Request

- [ ] `npm run build` (`tsc -b && vite build`) passes with **zero errors**
- [ ] Only files inside your feature folder (plus minimal route wiring) are modified
- [ ] `node_modules/` and `dist/` are **not** committed
- [ ] Tested against the running backend service locally
- [ ] Request **1 teammate review** before merging to `main`
