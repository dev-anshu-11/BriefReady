# BriefReady Chrome Extension (Manifest V3)

Lightweight capture companion that sends selected client emails or chat messages directly to your BriefReady server (`POST /api/projects/:id/sources`) as immutable sources in **Review Mode**.

## Security Model
- Zero AI provider secrets inside the extension.
- Uses a revocable Bearer session token stored in `chrome.storage.local`.
- Never auto-approves requirements, decisions, or scope baselines.

## Load Unpacked (Chrome / Edge)
1. Start BriefReady (`npm run dev` or `run.bat`).
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select this `extension/` folder.
4. Click the BriefReady extension icon, click **Connect Demo & Load Projects**, paste a message, and send it to BriefReady.
