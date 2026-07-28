Pharmacy Management System (PharmaScribe)

PharmaScribe is a pharmacy management system built to handle the day-to-day operations of a pharmacy business — inventory, sales, and stock expiry — in one place. It was built as an enterprise-grade system with a focus on real problems pharmacies run into: overselling stock, missing expiry dates, and losing work when the internet drops.

Live version: pharmascribe-pms.vercel.app

Why this project

Most small pharmacy setups still track stock and sales on paper or basic spreadsheets. That leads to a few recurring problems:

Stock that's about to expire gets missed until it's already unsellable, causing direct financial loss.
Sales patterns aren't tracked, so reordering is a guess instead of a decision based on actual demand.
A shaky internet connection means the system becomes unusable at the worst possible time — mid-sale, in front of a customer.

PharmaScribe was built to close these gaps directly, rather than bolting on generic reporting after the fact.

What it does

Sales velocity forecasting — Tracks how fast each product is actually selling and uses that to flag what needs reordering soon, instead of relying on fixed reorder thresholds that don't reflect real demand.

Automated expiry clearance — Surfaces stock nearing its expiry date ahead of time so it can be discounted or cleared before it becomes a write-off, instead of finding out when it's already too late.

Offline-first sync (PWA) — The app keeps working even without an active internet connection. Sales and stock changes are stored locally and synced back once the connection is restored, so a bad connection doesn't stop the counter from operating.

Project structure
pharmascribe-pms/
├── backend/     Server and API layer
└── frontend/    Next.js frontend application
Tech stack
Frontend: Next.js
Backend: (fill in based on what's actually in backend/ — Node/Express, etc.)
Deployment: Vercel
Getting started

Clone the repository:

git clone https://github.com/muhammadsajjad381/pharmascribe-pms.git
cd pharmascribe-pms

Run the frontend:

cd frontend
npm install
npm run dev

Run the backend:

cd backend
npm install
npm run start

Add any required environment variables (database connection, API keys, etc.) in a .env file inside backend/ before running it.

Status

This project is under active development. Some modules may still be incomplete or in progress.

Author

Muhammad Sajjad — github.com/muhammadsajjad381
