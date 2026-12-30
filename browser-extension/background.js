// BriefReady Companion — Background Service Worker (Manifest V3)
// Handles extension notifications, unread badge updates, and click-to-open BriefReady.

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'BRIEFREADY_NOTIFY') {
    const title = String(message.title || 'BriefReady');
    const body = String(message.body || 'Update ready in BriefReady.');
    chrome.notifications.create({
      type: 'basic',
      title,
      message: body,
      priority: 1,
    });
    if (typeof message.badgeCount === 'number') {
      chrome.action.setBadgeText({ text: message.badgeCount > 0 ? String(message.badgeCount) : '' });
      chrome.action.setBadgeBackgroundColor({ color: '#234fe6' });
    }
    sendResponse({ ok: true });
    return true;
  }

  if (message?.type === 'BRIEFREADY_CLEAR_BADGE') {
    chrome.action.setBadgeText({ text: '' });
    sendResponse({ ok: true });
    return true;
  }

  return false;
});

chrome.notifications.onClicked.addListener(async () => {
  const stored = await chrome.storage.local.get(['briefreadyBaseUrl']);
  const baseUrl = String(stored?.briefreadyBaseUrl || 'http://localhost:3000').replace(/\/+$/, '');
  chrome.tabs.create({ url: baseUrl });
});
