# BriefReady Companion — Chrome Extension (M29)

Manifest V3 companion extension for capturing client emails from **Gmail** or **Outlook Web** directly into BriefReady as immutable sources in **Review Mode**.

## Architecture (Hybrid)
1. **Chrome Extension (`/browser-extension`)**: On-demand Quick Capture, preview, project selection, and notifications. No continuous DOM polling.
2. **BriefReady Backend (`POST /api/extension/import`)**: Deduplication by `providerMessageId`, immutable source storage, notification creation, and honest AI analysis (`live_gemini` or `local_rule_based`).
3. **Official Provider APIs (Phase 3)**: Server-side Gmail API Pub/Sub & Microsoft Graph change notifications for automatic mailbox monitoring when OAuth credentials are configured.

## Load Unpacked in Chrome / Edge
1. Start BriefReady (`run.bat` or `npm run dev`).
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select this `browser-extension/` directory.
4. Click the **BriefReady Companion** icon → **Connect Demo** → open a Gmail/Outlook message (or paste text) → **Import to BriefReady**.

## Security & Privacy
- Minimum permissions: `activeTab`, `storage`, `notifications`.
- Never reads passwords, cookies, or unrelated websites.
- No OAuth secrets or AI keys inside extension code.
- Automatic monitoring is disabled with an honest **Configuration Required** state until backend OAuth env vars are set.
