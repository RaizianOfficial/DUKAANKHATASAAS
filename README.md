# DukaanKhata — Smart Digital Khata & Billing for Indian Retail

> **IMPORTANT**: **Documentation must be read before implementation.**  
> Any AI coding agent or software engineer working on this repository must strictly adhere to the source-of-truth documents located in [`docs/`](file:///c:/Users/SUNNY/OneDrive/Desktop/NEW_SAAS/docs).

---

## 1. Overview

**DukaanKhata** is an installable Progressive Web Application (PWA) designed for local Indian shopkeepers (Kirana stores, Chemists/Pharmacies, Stationery, Hardware, and General Retail). It digitizes traditional paper notebook bookkeeping (*bahi-khata*) while integrating fast digital cash memo generation, customer records, payment tracking, basic products catalog, instant WhatsApp statements, and a guided conversational **Dukaan Assistant**.

---

## 2. The Core Product Loop

$$\textbf{BILL} \longrightarrow \textbf{KHATA} \longrightarrow \textbf{PAYMENT} \longrightarrow \textbf{CUSTOMER HISTORY} \longrightarrow \textbf{ASSISTANT}$$

- **Fast Digital Billing**: Create bills in $<25\text{s}$, print 80mm POS slips or download PDFs, and share instant WhatsApp receipts.
- **Derived Ledger Mathematics**: Zero arbitrary balance typing. Customer balances are strictly derived from an auditable immutable ledger of `CREDIT` and `PAYMENT` transactions in Cloud Firestore.
- **Rule-Based Dukaan Assistant**: Guided conversational interface understanding natural Hinglish phrases (e.g., *"Rahul ne 500 diye"*, *"Aaj kitna sale hua?"*) with mandatory confirmation safeguards and browser-based Hindi TTS voice feedback.
- **Minimal Monochrome Glass UI**: High-contrast, dark-first, rounded modern aesthetic (`#09090B` base, hairline borders, frosted blur overlays, Lucide icons everywhere).

---

## 3. Technology Stack & Architecture

### Frontend
- **Framework**: React 18+ (SPA with `react-router-dom` / modular views)
- **Language**: TypeScript
- **Build Tool**: Vite (Lightning-fast HMR and bundle optimization)
- **Styling**: Tailwind CSS v3 (Minimal Monochrome Glass tokens)
- **Component Primitives**: shadcn/ui (Radix UI)
- **Iconography**: Lucide React (`1.5px` precision stroke)

### Backend & Cloud Infrastructure (BaaS)
- **Authentication**: Firebase Authentication (Phone OTP & Email/Password)
- **Database**: Cloud Firestore (Real-time NoSQL document store with atomic `runTransaction` and offline sync)
- **File Storage**: Firebase Storage (Bill PDFs, shop logos, statement exports)
- **Hosting & PWA**: Firebase Hosting + `vite-plugin-pwa` (Mobile standalone installable app)
- **Serverless Compute**: Firebase Cloud Functions (TypeScript)

---

## 4. Documentation Structure & Source-of-Truth Hierarchy

When design or implementation questions arise, resolve them using this strict hierarchy:

```
docs/
├── PRODUCT.md         # [Authority #1] Scope, target users, principles, core loop, MVP limits
├── UX.md              # [Authority #2] Information architecture, screen UX, states, transitions
├── ARCHITECTURE.md    # [Authority #3] React + Vite + Firebase architecture, Firestore data model, derived ledger math
├── ASSISTANT.md       # [Authority #4] Natural language grammar, intent parser, confirmation safety
└── DESIGN_SYSTEM.md   # [Authority #5] Minimal Monochrome Glass tokens, geometry, typography
```

### Document Summary

1. **[docs/PRODUCT.md](file:///c:/Users/SUNNY/OneDrive/Desktop/NEW_SAAS/docs/PRODUCT.md)** — Master product specifications, personas, core workflows, and in-scope vs out-of-scope MVP boundaries.
2. **[docs/UX.md](file:///c:/Users/SUNNY/OneDrive/Desktop/NEW_SAAS/docs/UX.md)** — Screen-by-screen UX specifications, desktop and mobile responsive layouts, confirmation dialogs, loading/error/empty/success state machines.
3. **[docs/ARCHITECTURE.md](file:///c:/Users/SUNNY/OneDrive/Desktop/NEW_SAAS/docs/ARCHITECTURE.md)** — Complete Firestore data models, atomic transactions (`runTransaction`), derived balance logic, Firebase Security Rules, and voice service architecture.
4. **[docs/ASSISTANT.md](file:///c:/Users/SUNNY/OneDrive/Desktop/NEW_SAAS/docs/ASSISTANT.md)** — Detailed conversational grammar, Hindi/Hinglish keywords, regex matchers, action schemas, safety confirmation modals, and voice templates.
5. **[docs/DESIGN_SYSTEM.md](file:///c:/Users/SUNNY/OneDrive/Desktop/NEW_SAAS/docs/DESIGN_SYSTEM.md)** — Complete token definitions for colors, glassmorphism, blur levels, corner radii, typography pairings, and UI component blueprints.

---

## 5. Implementation Workflow (For Future Execution)

When implementation commences in subsequent steps, the implementation agent must follow this phased execution plan:

1. **Phase 1: Project Scaffolding & Design Foundation**
   - Scaffold Vite + React + TypeScript app with Tailwind CSS, shadcn/ui, and Lucide React.
   - Configure Tailwind tokens and CSS variables matching `DESIGN_SYSTEM.md`.
2. **Phase 2: Firebase Configuration & Core Services**
   - Initialize Firebase SDK (`firebase.ts`) for Auth, Firestore, Storage.
   - Deploy/configure multi-tenant Firestore security rules (`firestore.rules`).
   - Implement domain services with atomic `runTransaction` (`billing.service.ts`, `ledger.service.ts`).
3. **Phase 3: Core UI Modules**
   - Build App Shell, Dashboard, Billing Desk with Print/PDF export, Khata Ledger, and Customer Profiles.
4. **Phase 4: Dukaan Assistant & Hindi Voice Engine**
   - Implement rule-based intent parser, confirmation dialogs, action dispatcher, and Web Speech Synthesis Hindi voice feedback.
5. **Phase 5: PWA Caching & Firebase Hosting Deployment**
   - Service worker registration with `vite-plugin-pwa`, offline shell caching, and Firebase deployment.
