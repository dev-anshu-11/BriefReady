const statePill = document.getElementById('statePill');
const connectBtn = document.getElementById('connectBtn');
const captureBtn = document.getElementById('captureBtn');
const optionsBtn = document.getElementById('optionsBtn');
const projectSelect = document.getElementById('projectSelect');
const senderEl = document.getElementById('sender');
const subjectEl = document.getElementById('subject');
const bodyEl = document.getElementById('body');
const importBtn = document.getElementById('importBtn');
const openAppBtn = document.getElementById('openAppBtn');
const statusMsg = document.getElementById('statusMsg');

let baseUrl = 'http://localhost:3000';
let authToken = null;
let capturedMeta = {
  provider: 'gmail',
  providerMessageId: '',
  threadId: '',
  recipient: '',
  receivedAt: '',
};

function setState(label, tone = '') {
  statePill.textContent = label;
  statePill.className = `state-pill ${tone}`.trim();
}

function showMsg(text, isError = false) {
  statusMsg.textContent = text;
  statusMsg.className = `msg show ${isError ? 'err' : 'ok'}`;
}

async function loadProjects() {
  if (!authToken) return false;
  const res = await fetch(`${baseUrl}/api/projects`, {
    headers: { Authorization: `Bearer ${authToken}` },
  });
  if (res.status === 401) {
    authToken = null;
    await chrome.storage.local.remove(['briefreadyToken']);
    setState('Authentication required — click Connect BriefReady', 'warn');
    return false;
  }
  if (!res.ok) return false;
  const data = await res.json();
  projectSelect.innerHTML = '<option value="">Unassigned Communications</option>';
  for (const p of data.projects || []) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    projectSelect.appendChild(opt);
  }
  return true;
}

async function detectGmailEmail() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !tab.url) {
      setState('Not on Gmail — manual paste available', 'warn');
      return;
    }
    if (!tab.url.includes('mail.google.com')) {
      setState('Not on Gmail — manual paste available', 'warn');
      return;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content/extractor.js'],
    });
    const payload = results?.[0]?.result;
    if (!payload?.ok) {
      setState(payload?.state === 'no_email_open' ? 'No email open in Gmail' : 'Not on Gmail', 'warn');
      if (payload?.reason) showMsg(payload.reason, true);
      return;
    }

    senderEl.value = payload.sender || '';
    subjectEl.value = payload.subject || '';
    bodyEl.value = payload.body || '';
    capturedMeta = {
      provider: 'gmail',
      providerMessageId: payload.providerMessageId,
      threadId: payload.threadId || '',
      recipient: payload.recipient || '',
      receivedAt: payload.receivedAt || new Date().toISOString(),
    };
    setState('Preview ready — select project & import', 'ok');
    statusMsg.className = 'msg';
  } catch (err) {
    setState('Could not inspect active tab', 'err');
    showMsg(err?.message || 'Retry on an open Gmail email or paste manually.', true);
  }
}

async function init() {
  const stored = await chrome.storage.local.get(['briefreadyBaseUrl', 'briefreadyToken']);
  baseUrl = String(stored?.briefreadyBaseUrl || 'http://localhost:3000').replace(/\/+$/, '');
  authToken = stored?.briefreadyToken || null;

  try {
    const h = await fetch(`${baseUrl}/api/health`);
    if (!h.ok) throw new Error('Server unreachable');
  } catch {
    setState('Import failed — BriefReady server offline', 'err');
    showMsg(`Start BriefReady at ${baseUrl} (or change URL in Settings).`, true);
    return;
  }

  if (authToken) {
    const ok = await loadProjects();
    if (ok) {
      setState('Connected to BriefReady', 'ok');
      await detectGmailEmail();
    }
  } else {
    setState('Authentication required — click Connect', 'warn');
  }
}

connectBtn.addEventListener('click', async () => {
  connectBtn.disabled = true;
  try {
    const res = await fetch(`${baseUrl}/api/demo/session`, { method: 'POST' });
    if (!res.ok) throw new Error('Could not authenticate with BriefReady.');
    const data = await res.json();
    authToken = data.token;
    await chrome.storage.local.set({ briefreadyToken: authToken, briefreadyBaseUrl: baseUrl });
    await loadProjects();
    setState('Connected — ready to capture', 'ok');
    showMsg('Connected to BriefReady workspace.');
    await detectGmailEmail();
  } catch (err) {
    setState('Authentication failed', 'err');
    showMsg(err?.message || 'Could not reach BriefReady server.', true);
  } finally {
    connectBtn.disabled = false;
  }
});

captureBtn.addEventListener('click', async () => {
  captureBtn.disabled = true;
  await detectGmailEmail();
  captureBtn.disabled = false;
});

importBtn.addEventListener('click', async () => {
  if (!authToken) {
    setState('Authentication required', 'warn');
    showMsg('Click Connect BriefReady before importing.', true);
    return;
  }
  const body = bodyEl.value.trim();
  if (!body) {
    showMsg('Open a Gmail message or paste email text before importing.', true);
    return;
  }

  importBtn.disabled = true;
  setState('Importing to BriefReady…', 'warn');
  try {
    const selectedOpt = projectSelect.options[projectSelect.selectedIndex];
    const res = await fetch(`${baseUrl}/api/extension/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        provider: capturedMeta.provider || 'gmail',
        providerMessageId: capturedMeta.providerMessageId || `gmail-manual-${Date.now()}`,
        threadId: capturedMeta.threadId || '',
        sender: senderEl.value.trim() || 'Unknown Sender',
        recipient: capturedMeta.recipient || '',
        subject: subjectEl.value.trim() || 'Captured Client Email',
        body,
        receivedAt: capturedMeta.receivedAt || new Date().toISOString(),
        projectId: projectSelect.value || null,
        projectName: projectSelect.value ? selectedOpt?.textContent || '' : 'Unassigned Communications',
      }),
    });
    const data = await res.json();
    if (res.status === 401) {
      authToken = null;
      await chrome.storage.local.remove(['briefreadyToken']);
      setState('Authentication required', 'warn');
      showMsg('Session expired. Click Connect BriefReady again.', true);
      return;
    }
    if (res.status === 409) {
      setState('Duplicate prevented', 'warn');
      showMsg('This email was already imported into BriefReady.', true);
      return;
    }
    if (!res.ok) throw new Error(data.message || data.error || `Import failed (${res.status})`);

    setState('Successfully imported', 'ok');
    showMsg(`Email successfully added to BriefReady (${data.signalsCount || 0} signal(s) extracted, mode: ${data.mode}).`);
    openAppBtn.style.display = 'block';
    chrome.runtime.sendMessage({
      type: 'BRIEFREADY_NOTIFY',
      title: 'Email Imported to BriefReady',
      body: `${subjectEl.value.trim() || 'Client Email'} added to Communication Center.`,
      badgeCount: data.unreadCount,
    });
    bodyEl.value = '';
    subjectEl.value = '';
    capturedMeta.providerMessageId = '';
  } catch (err) {
    setState('Import failed', 'err');
    showMsg(err?.message || 'Unable to import email.', true);
  } finally {
    importBtn.disabled = false;
  }
});

openAppBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: baseUrl });
});

optionsBtn.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

init();
