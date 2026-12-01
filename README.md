<div align="center">

# Teton Care OS
### Ambient Health Monitoring Dashboard

A production-inspired clinical frontend application built with **React**, **TypeScript**, and **Tailwind CSS** — designed to demonstrate how ambient sensor telemetry empowers care teams to intervene faster, prevent falls, and operate with privacy by default.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-0f766e?style=for-the-badge&logo=vercel&logoColor=white)](https://ambient-health-monitoring-dashboard.vercel.app/)
[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

**[Explore Live Demo →](https://ambient-health-monitoring-dashboard.vercel.app/)**

</div>

---

## Overview

**Teton Care OS** was built as a portfolio showcase tailored to **Teton's** mission of redefining healthcare through ambient AI technology and high-craft product experiences. As populations age and care teams face growing pressure, interfaces must surface critical risk events immediately while keeping long-term preventive insights calm, legible, and actionable.

---

## Key Features

### 1. Live Shift Dashboard *(Care Worker View)*
* **Real-Time Ambient Telemetry:** Monitors 8 resident rooms with live-updating respiration rates (`bpm`), sleep scores, gait stability, and last movement timestamps.
* **Instant Filtering & Search:** Filter rooms by status (*All Rooms*, *Needs Attention*, *Resting*, *Active*) or search by resident name and room number.
* **Interactive Resident Slide-Over:** Click any room card to inspect 7-day interactive SVG health trend charts (*Gait Stability*, *Sleep Score*, *Respiration*), review AI preventive insights, and log shift care notes.

### 2. Real-Time Fall Alert & Response Workflow
* **Fall Simulation:** Trigger a simulated floor-level fall alert at any time via the **Simulate Fall Alert** control in the top navigation bar.
* **High-Contrast Alert Banner:** Displays the affected room, resident, and a live elapsed response timer (`MM:SS`).
* **Two-Step Resolution:** Care staff can **Acknowledge & Respond** and subsequently **Mark Resolved**, automatically recalculating the facility's average response time KPI.

### 3. Health Trends & Fall Prevention Analytics *(Care Manager View)*
* **Facility-Wide Metrics:** Aggregated 7-day sleep quality bar chart and preventive intervention rate gauge.
* **High-Risk Ranking:** Automatically ranks residents by 7-day gait stability decline to prioritize early physiotherapy or clinical follow-up.
* **Role-Based Controls (RBAC):** Switch to the **Care Manager** role to unlock **CSV Clinical Report Export** and configurable **Sensor Alert Thresholds** (gait and respiration guardrails).

### 4. Privacy, Safety & Multi-Market Support
* **GDPR Privacy Mode:** One-click toggle that masks resident full names into initials + room number across the entire UI and CSV exports.
* **Multi-Language Support (i18n):** Instant switching between **English (`EN`)**, **Danish (`DA`)**, and **German (`DE`)** to reflect operations across the Nordics, UK, DACH, and US.
* **Immutable Audit Log:** Every alert trigger, acknowledgement, resolution, privacy mode toggle, care note, threshold update, and report export is automatically recorded with a timestamp and actor role.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 18 + TypeScript | Type-safe component architecture & domain modeling |
| **Build Tool** | Vite | Fast HMR and optimized production bundling |
| **Styling** | Tailwind CSS | Scandinavian MedTech visual hierarchy & responsive layout |
| **Icons** | Lucide React | Crisp, consistent clinical iconography |
| **Visualization** | Custom Interactive SVG | Zero-dependency, lightweight 7-day trend charts |
| **Deployment** | Vercel | Continuous deployment directly from GitHub |

---

## Getting Started

### Prerequisites
* **Node.js** `v18+`
* **npm** or **yarn**

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/davud2635/vite-project.git
cd vite-project

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

---

## Engineering & Product Decisions

* **Type-Safe Domain Modeling:** Strict TypeScript interfaces for residents, ambient vitals, alerts, roles, and audit events ensure predictable state transitions across views.
* **Zero-Dependency Charts:** Hover-interactive SVG trend charts are built directly in React to keep bundle size minimal and rendering sharp on both desktop and mobile viewports.
* **Privacy by Default:** Health data sensitivity is treated as a first-class UI concern via role-based gating, instant PII masking, and full auditability.

---

## Production Roadmap

* **Real-Time Transport:** Replace simulated sensor ticks with WebSockets or Server-Sent Events (SSE) backed by TanStack Query.
* **Automated Guardrails & CI/CD:** Add unit tests with Vitest, end-to-end alert workflow tests with Playwright, and GitHub Actions pipelines for type-checking and linting.
* **Mobile Companion:** Extend the shared TypeScript domain layer to a React Native (Expo) app with push notifications for on-shift care workers.

---

<div align="center">
  <sub>Built by <a href="https://github.com/davud2635">Davud Ciftci</a> · <a href="https://ambient-health-monitoring-dashboard.vercel.app/">Live Demo</a></sub>
</div>
