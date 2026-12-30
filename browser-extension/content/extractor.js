// BriefReady Companion — On-Demand Gmail Email Extractor
// Executes ONLY when explicitly invoked by the user via chrome.scripting.executeScript.
// Never polls the DOM continuously and never silently falls back to a different email.

(function extractGmailEmail() {
  const host = window.location.hostname;
  if (!host.includes('mail.google.com')) {
    return {
      ok: false,
      state: 'not_on_gmail',
      reason: 'Open Gmail (mail.google.com) to capture a client email, or paste text manually below.',
    };
  }

  // Locate currently expanded message inside Gmail thread view
  const subjectEl = document.querySelector('h2.hP');
  const messageBodies = Array.from(document.querySelectorAll('.a3s.aiL')).filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });

  if (!subjectEl || messageBodies.length === 0) {
    return {
      ok: false,
      state: 'no_email_open',
      reason: 'No email thread is open. Click a client email in Gmail, then click Capture again.',
    };
  }

  // Use the last visible expanded message in the thread (most recent reply)
  const activeBodyEl = messageBodies[messageBodies.length - 1];
  const messageContainer = activeBodyEl.closest('[data-message-id], .gs, .adn') || document;

  const senderEl =
    messageContainer.querySelector('span.gD') ||
    document.querySelector('span.gD');
  const recipientEl =
    messageContainer.querySelector('span.g2') ||
    document.querySelector('span.g2');
  const dateEl =
    messageContainer.querySelector('span.g3') ||
    document.querySelector('span.g3');

  const dataMessageId =
    messageContainer.getAttribute?.('data-message-id') ||
    messageContainer.getAttribute?.('data-legacy-message-id') ||
    '';
  const threadMatch = window.location.hash.match(/\/([a-zA-Z0-9_-]{10,})$/);
  const threadId = threadMatch?.[1] || '';

  const bodyText = (activeBodyEl.innerText || activeBodyEl.textContent || '').trim();
  const subject = (subjectEl.textContent || '').trim();
  const sender =
    senderEl?.getAttribute('email') ||
    senderEl?.textContent?.trim() ||
    '';
  const recipient =
    recipientEl?.getAttribute('email') ||
    recipientEl?.textContent?.trim() ||
    '';
  const receivedAt =
    dateEl?.getAttribute('title') ||
    dateEl?.textContent?.trim() ||
    new Date().toISOString();

  if (!bodyText || !subject) {
    return {
      ok: false,
      state: 'no_email_open',
      reason: 'Could not read the email body reliably. Retry or paste the message manually below.',
    };
  }

  // Deterministic fallback ID from subject + sender + body prefix if Gmail omits data-message-id
  const rawKey = dataMessageId || `${threadId}|${sender}|${subject}|${bodyText.slice(0, 80)}`;
  const providerMessageId = `gmail-${btoa(unescape(encodeURIComponent(rawKey))).replace(/[^a-zA-Z0-9]/g, '').slice(0, 32)}`;

  return {
    ok: true,
    state: 'email_detected',
    provider: 'gmail',
    subject,
    sender: sender || 'Unknown Sender',
    recipient,
    receivedAt,
    body: bodyText.slice(0, 50000),
    threadId,
    providerMessageId,
    url: window.location.href,
  };
})();
