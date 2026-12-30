const connBadge = document.getElementById('connBadge');
const captureBtn = document.getElementById('captureBtn');
const connectBtn = document.getElementById('connectBtn');
const optionsBtn = document.getElementById('optionsBtn');
const projectSelect = document.getElementById('projectSelect');
const senderEl = document.getElementById('sender');
const subjectEl = document.getElementById('subject');
const bodyEl = document.getElementById('body');
const noteEl = document.getElementById('note');
const importBtn = document.getElementById('importBtn');
const openAppBtn = document.getElementById('openAppBtn');
const statusMsg = document.getElementById('statusMsg');

let baseUrl = 'http://localhost:3000';
let authToken = null;
let capturedMeta = { provider: 'manual', providerMessageId: '', threadId: '', receivedAt: '' };

function showStatus(text, isError = false) {
  statusMsg.textContent = text;
  statusMsg.className = `status show ${isError ? 'err' : 'ok'}`;
}

async function init() {
  const stored = await chrome.storage.local.get(['briefreadyBaseUrl', 'briefreadyToken']);
  baseUrl = String(stored?.briefreadyBaseUrl || 'http://localhost:3000').replace(/\/+$/, '');
  authToken = stored?.briefreadyToken || null;

  try {
    const hRes = await fetch(`${baseUrl}/api/health`);
    if (hRes.ok) {
      connBadge.textContent = authToken ? 'Connected to BriefReady' : 'Server online · Click Connect';
      connBadge.className = authToken ? 'badge ok' : 'badge';
      if (authToken) await loadProjects();
    } else {
      connBadge.textContent = 'BriefReady server unreachable';
    }
  } catch {
    connBadge.textContent = 'BriefReady offline (start localhost:3000)';
  }
}

async function loadProjects() {
  try {
    const res = await fetch(`${baseUrl}/api/projects`, {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });
    if (!res.ok) return;
    const data = await res.json();
    projectSelect.innerHTML = '<option value="">Unassigned Communications (review later)</option>';
    for (const p of data.projects || []) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      projectSelect.appendChild(opt);
    }
  } catch {
    // ignore
  }
}

connectBtn.addEventListener('click', async () => {
  connectBtn.disabled = true;
  try {
    const res = await fetch(`${baseUrl}/api/demo/session`, { method: 'POST' });
    if (!res.ok) throw new Error('Could not connect to BriefReady demo session.');
    const data = await res.json();
    authToken = data.token;
    await chrome.storage.local.set({ briefreadyToken: authToken, briefreadyBaseUrl: baseUrl });
    connBadge.textContent = 'Connected (Demo Sandbox)';
    connBadge.className = 'badge ok';
    await loadProjects();
    showStatus('Connected to BriefReady.');
  } catch (err) {
    showStatus(err.message || 'Connection failed.', true);
  } finally {
    connectBtn.disabled = false;
  }
});

captureBtn.addEventListener('click', async () => {
  captureBtn.disabled = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error('No active browser tab.');
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content/extractor.js'],
    }).catch(() => null);

    const payload = results?.[0]?.result;
    if (!payload) {
      showStatus('Automatic capture requires Gmail/Outlook tab access — you can paste email text below.', true);
      return;
    }
    if (!payload.detected) {
      showStatus(payload.reason || 'No open email detected. Paste email text manually below.', true);
      return;
    }
    senderEl.value = payload.sender || '';
    subjectEl.value = payload.subject || '';
    bodyEl.value = payload.body || '';
    capturedMeta = {
      provider: payload.provider,
      providerMessageId: payload.providerMessageId,
      threadId: payload.threadId || '',
      receivedAt: payload.receivedAt || new Date().toISOString(),
    };
    showStatus(`Captured email from ${payload.provider.toUpperCase()}. Review before importing.`);
  } catch (err) {
    showStatus(err.message || 'Could not capture active tab.', true);
  } finally {
    captureBtn.disabled = false;
  }
});

importBtn.addEventListener('click', async () => {
  const body = bodyEl.value.trim();
  if (!body) {
    showStatus('Capture or paste an email body before importing.', true);
    return;
  }
  importBtn.disabled = true;
  try {
    const selectedOpt = projectSelect.options[projectSelect.selectedIndex];
    const res = await fetch(`${baseUrl}/api/extension/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({
        provider: capturedMeta.provider || 'manual',
        providerMessageId: capturedMeta.providerMessageId || `ext-${Date.now()}`,
        threadId: capturedMeta.threadId || '',
        sender: senderEl.value.trim() || 'Unknown Sender',
        subject: subjectEl.value.trim() || 'Captured Client Email',
        body,
        receivedAt: capturedMeta.receivedAt || new Date().toISOString(),
        projectId: projectSelect.value || null,
        projectName: projectSelect.value ? selectedOpt?.textContent || '' : 'Unassigned Communications',
        note: noteEl.value.trim(),
      }),
    });
    const data = await res.json();
    if (res.status === 409) {
      showStatus('This email was already imported (duplicate prevented).', true);
      return;
    }
    if (!res.ok) throw new Error(data.message || data.error || `Import failed (${res.status})`);

    showStatus('Email successfully added to BriefReady.');
    openAppBtn.style.display = 'block';
    chrome.runtime.sendMessage({
      type: 'BRIEFREADY_NOTIFY',
      title: 'Email Imported to BriefReady',
      body: `${subjectEl.value.trim() || 'Client Email'} added for Review Mode (${data.signalsCount || 0} signal(s)).`,
      badgeCount: data.unreadCount,
    });
    bodyEl.value = '';
    subjectEl.value = '';
    noteEl.value = '';
  } catch (err) {
    showStatus(err.message || 'Import failed.', true);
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
