// BriefReady Companion — On-Demand Email Extractor
// NO continuous DOM polling! Runs ONLY when the user explicitly clicks Quick Capture.

(function extractActiveEmail() {
  const host = window.location.hostname;

  // Provider Adapter: Gmail
  function extractGmail() {
    const subjectEl = document.querySelector('h2.hP');
    const bodyEl = document.querySelector('.a3s.aiL');
    const senderEl = document.querySelector('span.gD');
    const dateEl = document.querySelector('span.g3');
    const threadMatch = window.location.hash.match(/\/([a-zA-Z0-9_-]{10,})$/);

    if (!subjectEl && !bodyEl) {
      return {
        detected: false,
        provider: 'gmail',
        reason: 'Open a specific email thread in Gmail before capturing.',
      };
    }

    return {
      detected: true,
      provider: 'gmail',
      subject: subjectEl?.textContent?.trim() || 'Gmail Thread',
      sender: senderEl?.getAttribute('email') || senderEl?.textContent?.trim() || 'Unknown Sender',
      recipient: '',
      receivedAt: dateEl?.getAttribute('title') || dateEl?.textContent?.trim() || new Date().toISOString(),
      body: bodyEl?.innerText?.trim() || '',
      threadId: threadMatch?.[1] || '',
      providerMessageId: `gmail-${threadMatch?.[1] || Date.now()}`,
      url: window.location.href,
    };
  }

  // Provider Adapter: Outlook Web (shared contract)
  function extractOutlook() {
    const subjectEl = document.querySelector('[role="heading"]');
    const bodyEl = document.querySelector('[aria-label="Message body"], .rps_');
    const senderEl = document.querySelector('[data-testid="message-from"], span.OZZZK');

    if (!bodyEl) {
      return {
        detected: false,
        provider: 'outlook',
        reason: 'Open a specific email in Outlook Web before capturing.',
      };
    }

    return {
      detected: true,
      provider: 'outlook',
      subject: subjectEl?.textContent?.trim() || 'Outlook Message',
      sender: senderEl?.textContent?.trim() || 'Unknown Sender',
      recipient: '',
      receivedAt: new Date().toISOString(),
      body: bodyEl?.innerText?.trim() || '',
      threadId: '',
      providerMessageId: `outlook-${Date.now()}`,
      url: window.location.href,
    };
  }

  if (host.includes('mail.google.com')) {
    return extractGmail();
  }
  if (host.includes('outlook.office.com') || host.includes('outlook.live.com')) {
    return extractOutlook();
  }

  return {
    detected: false,
    provider: 'manual',
    reason: 'Not on Gmail or Outlook. You can paste an email manually below.',
  };
})();
