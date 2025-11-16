
AirportRideShare — Preview Version
=================================

This is a minimal preview of the AirportRideShare (AirportMate-like) app.
It includes a simple backend (mocked OTP and in-memory storage) and a frontend (Vite + React).

How to run locally:
-------------------

Requirements: Node.js (16+ recommended) and npm

1. Backend
   cd backend
   npm install
   npm start
   Backend runs on http://localhost:4000

2. Frontend
   cd frontend
   npm install
   npm run dev
   Frontend runs on http://localhost:5173 (Vite) and talks to backend on port 4000

Notes:
- OTPs are mocked and printed to backend console. Use the printed OTP to verify.
- Aadhaar verification is not implemented in this preview (demo only).
- All data is stored in-memory and will be lost when server restarts.

This preview is intended as a fast prototype for exploration and manual testing.
