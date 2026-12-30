# BriefReady Companion — Gmail Quick Capture (Chrome Extension, MV3)

Compact Chrome Extension (Manifest V3) for capturing an open **Gmail** client email into **BriefReady** with preview, project selection, duplicate protection, and direct visibility inside BriefReady's **Communication Center**.

## Permissions (Minimum Required)
- `activeTab` — inspects the current tab **only** when you click the extension icon.
- `scripting` — injects `content/extractor.js` on demand to read the currently expanded Gmail email (zero continuous DOM polling).
- `storage` — stores the BriefReady server URL and revocable session token.
- `notifications` — shows import confirmation alerts.

## Load Unpacked in Chrome / Edge
1. Start BriefReady (`run.bat` or `npm run dev` on `http://localhost:3000`).
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select `d:\HACKTHEFUTURE\BriefReady\browser-extension`.
4. Pin **BriefReady — Capture Client Email**.

## How to Use
1. Click the extension icon → **Connect BriefReady** (issues an authenticated session token).
2. Open a client email thread in **Gmail** (`mail.google.com`).
3. Click **Detect Open Email** to preview **Sender**, **Subject**, and **Body** (or paste text manually if needed).
4. Choose a **BriefReady Project** (or **Unassigned Communications**).
5. Click **Import to BriefReady**.
   - Duplicates are rejected (`409`) using the provider message ID.
   - Imported emails appear in BriefReady's **Communication Center** under **Captured from Browser Extension**.

## Current Limitations
- Supports **Gmail** on-demand Quick Capture; Outlook and automatic background mailbox push (Pub/Sub / Graph webhooks) require external OAuth credentials.
- No Chrome Web Store build or PKCE login flow yet; local demo session token connects to `http://localhost:3000` (configurable in Settings).
