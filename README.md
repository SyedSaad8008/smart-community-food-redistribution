# Smart Community – Food Surplus Redistribution Platform

**Tagline:** Smart • Local • Fast  
**Team:** NUTRINEX (Team Number: 6) | **Department:** CSE-D | **Section:** B2  
**Team Members (Roll Numbers):** `160925733197`, `160925733212`, `160925733215`

A simple, locally runnable full-stack web application connecting restaurants, college cafeterias, event organizers, and individual donors with nearby NGOs, shelters, and volunteers across Hyderabad to rescue surplus food and reduce waste.

---

## Easiest Way to Run (No Python or Node.js Required!)

If you downloaded this project on Windows just to present the demo:

1. **Double-click `start.bat`** inside the project folder.
   - If Python + FastAPI are installed, it automatically initializes the SQLite database (`backend/smart_community.db`) with Hyderabad sample data, starts the FastAPI backend + frontend on `http://127.0.0.1:8000`, and opens your browser.
   - **If Python and Node.js are NOT installed**, `start.bat` automatically starts a built-in Windows local server (no installation needed!) and opens `http://127.0.0.1:8000` in your browser with all sample data and interactive features ready.
2. **Even simpler alternative:** Double-click `standalone\index.html` directly to open the full interactive app in Chrome or Microsoft Edge with zero setup.
3. **To stop background servers:** Double-click `stop.bat`.

---

## Deploying to Vercel (Zero Configuration)

1. Push this repository to GitHub.
2. Go to [Vercel](https://vercel.com) → **Add New Project** → import the GitHub repository.
3. Keep the default settings (`Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist`) and click **Deploy**.
4. Share the live Vercel link so anyone can test the complete prototype from any laptop or phone browser without installing anything.

---

## Full-Stack Developer Setup (Optional)

### Technology Stack
- **Frontend:** React, TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** Python, FastAPI
- **Database:** SQLite (`backend/smart_community.db`, auto-created and seeded on startup)

### Run Full-Stack Locally
```bash
# 1. Install Python dependencies
pip install -r backend/requirements.txt

# 2. Install & build frontend (only needed if you edit src/)
npm install
npm run build:all

# 3. Start backend + built frontend
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```
Open `http://127.0.0.1:8000` in your browser.

For live frontend hot-reload during development:
```bash
# Terminal 1: Backend API
python -m uvicorn backend.main:app --reload --port 8000

# Terminal 2: Vite Dev Server (proxies /api to port 8000)
npm run dev
```

---

## Quick Faculty Demo Walkthrough

1. **Home Dashboard:** View live statistics (total donations, available meals, completed pickups, meals rescued, NGOs, volunteers) populated with Hyderabad sample records.
2. **Food Donor:** Click **Donate Food** (or switch role to **Donor**), fill or auto-fill the form, and click **Submit Donation**. Note the generated ID (e.g. `DON-1005`).
3. **NGO / Shelter:** Switch to **NGO**, choose an NGO (e.g. *Hope Shelter*), and click **Accept Donation** on the newly posted food.
4. **Volunteer:** Switch to **Volunteer**, choose a volunteer (*Ahmed*, *Rahul*, or *Priya*), and click **Accept Pickup** → **Mark Food Collected** → **Mark Delivered**.
5. **Donation Tracking & Impact:** View the 6-stage progress timeline (`Available` → `Accepted` → `Pickup Assigned` → `Food Collected` → `Delivered` → `Completed`) and check updated numbers on **Home Dashboard** & **Impact Dashboard**.
6. **Reset Anytime:** Click **Reset Sample Data** in the sidebar to restore the initial Hyderabad demo records.
