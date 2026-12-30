# BriefReady — Working Project Link

## Current Deployment Status
- **Status:** Not yet deployed to a public URL from this local environment.
- **Reason / Blocker:** No cloud hosting CLI session, service credentials, or `APP_URL` deployment target are configured in this workspace. Per submission integrity rules, no placeholder or invented URL is listed.

## Verified Local Runtime
- **Command:** `npm run build && npm start` (or double-click `run.bat` on Windows)
- **Local URL:** `http://localhost:3000`
- **Production Build Verified:** Yes (`dist/` + `server.js` built cleanly on 31 December 2026)

## Exact Steps to Deploy Publicly (Node.js Host — Render / Railway / Fly.io)
1. Push this repository to GitHub (see `REPOSITORY_LINK.md`).
2. Create a new **Web Service** on Render or Railway connected to the repository.
3. Configure:
   - **Runtime:** Node.js `>= 22.5` (tested on Node `v25.2.1`)
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Environment Variables:**
     - `NODE_ENV=production`
     - `GEMINI_API_KEY=<optional — enables live Gemini; works cleanly without it>`
     - `BRIEFREADY_DB_PATH=/var/data/briefready.sqlite` *(attach persistent disk if desired)*
4. After deployment, open the generated `https://...` URL, click **Insert Sample Request → Analyze Request**, verify edit/save/copy work, and paste that verified public URL into your hackathon submission portal.
