Teton Care OS — Ambient Health Monitoring Dashboard
A production-inspired clinical frontend application built with React, TypeScript, and Tailwind CSS, designed to demonstrate how ambient sensor telemetry empowers care teams to intervene faster, prevent falls, and operate with privacy by default.
This project was created as a portfolio showcase tailored to Teton's mission of redefining healthcare through ambient AI technology and high-craft product experiences.
---
Key Features
1. Live Shift Dashboard (Care Worker View)
Real-Time Ambient Telemetry: Monitors 8 resident rooms with live-updating respiration rates (bpm), sleep scores, gait stability, and last movement timestamps.
Instant Filtering & Search: Filter rooms by status (All Rooms, Needs Attention, Resting, Active) or search by resident name/room number.
Interactive Resident Slide-Over: Click any room card to inspect 7-day interactive SVG health trend charts (Gait Stability, Sleep Score, Respiration), view actionable AI preventive insights, and log shift care notes.
2. Real-Time Fall Alert & Response Workflow
Fall Simulation: Trigger a simulated floor-level fall alert at any time via the Simulate Fall Alert control in the top navigation bar.
High-Contrast Alert Banner: Displays the affected room, resident, and a live elapsed response timer (`MM:SS`).
Two-Step Resolution: Care staff can Acknowledge & Respond and subsequently Mark Resolved, automatically updating the facility's average response time KPI.
3. Health Trends & Fall Prevention Analytics (Care Manager View)
Facility-Wide Metrics: Aggregated 7-day sleep quality bar chart and preventive intervention rate gauge.
High-Risk Ranking: Residents automatically ranked by 7-day gait stability decline to prioritize early physiotherapy or clinical checks.
Role-Based Controls: Switch to the Care Manager role to unlock CSV Clinical Report Export and configurable Sensor Alert Thresholds (gait & respiration guardrails).
4. Privacy, Safety & Multi-Market Support
GDPR Privacy Mode: One-click toggle that masks resident full names into initials + room number across the entire UI and CSV exports.
Multi-Language Support (i18n): Instant switching between English (`EN`), Danish (`DA`), and German (`DE`) to reflect operations across the Nordics, UK, DACH, and US.
Immutable Audit Log: Every alert trigger, acknowledgement, resolution, privacy mode toggle, care note, threshold update, and report export is automatically recorded with a timestamp and actor role.
---
Tech Stack
Framework: React 18 + TypeScript
Build Tool: Vite
Styling: Tailwind CSS (Scandinavian MedTech aesthetic)
Icons: Lucide React
Data Visualization: Custom, zero-dependency interactive SVG charts
---
Getting Started
Prerequisites
Node.js (v18 or higher)
npm or yarn
Installation & Local Development
Clone the repository
```bash
   git clone https://github.com/davud2635/vite-project.git
   cd vite-project
   ```
Install dependencies
```bash
   npm install
   ```
(Ensure `lucide-react` and Tailwind CSS are installed in your Vite setup):
```bash
   npm install lucide-react
   ```
Start the development server
```bash
   npm run dev
   ```
Build for production
```bash
   npm run build
   ```
---
Engineering & Product Decisions
Type-Safe Domain Modeling: Strict TypeScript interfaces for residents, ambient vitals, alerts, roles, and audit events ensure predictable state transitions.
Zero-Dependency Charts: Built lightweight, hover-interactive SVG trend charts directly in React to keep bundle size minimal and rendering crisp on both desktop and mobile viewports.
Privacy by Default: Health data sensitivity is treated as a first-class UI concern via role-based gating, instant PII masking, and full auditability.
---
Potential Next Steps (Production Roadmap)
Real-Time Transport: Replace simulated sensor ticks with WebSockets or Server-Sent Events (SSE) backed by TanStack Query.
Automated Guardrails & CI/CD: Add unit tests with Vitest, end-to-end alert workflow tests with Playwright, and GitHub Actions pipelines for type-checking and linting.
Mobile Companion: Extend the shared TypeScript domain layer to a React Native (Expo) app with push notifications for on-shift care workers.