const apiBaseEl = document.getElementById('apiBase');
const projectSelectEl = document.getElementById('projectSelect');
const connectBtn = document.getElementById('connectBtn');
const titleEl = document.getElementById('title');
const originEl = document.getElementById('origin');
const contentEl = document.getElementById('content');
const sendBtn = document.getElementById('sendBtn');
const statusEl = document.getElementById('statusMsg');

let authToken = null;

function showStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.className = isError ? 'msg err' : 'msg ok';
}

async function loadProjects() {
  const base = apiBaseEl.value.trim().replace(/\/+$/, '');
  const res = await fetch(`${base}/api/projects`, {
    headers: { Authorization: `Bearer ${authToken}` },
  });
  if (!res.ok) throw new Error(`Could not load projects (${res.status})`);
  const data = await res.json();
  projectSelectEl.innerHTML = '';
  for (const p of data.projects || []) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    projectSelectEl.appendChild(opt);
  }
  sendBtn.disabled = !(data.projects && data.projects.length > 0);
  if (data.projects?.length) {
    showStatus(`Connected. ${data.projects.length} project(s) ready.`);
  } else {
    showStatus('Connected, but no projects exist yet.', true);
  }
}

connectBtn.addEventListener('click', async () => {
  connectBtn.disabled = true;
  try {
    const base = apiBaseEl.value.trim().replace(/\/+$/, '');
    const stored = await chrome.storage?.local?.get?.(['briefreadyToken']);
    if (stored?.briefreadyToken) {
      authToken = stored.briefreadyToken;
      await loadProjects();
      return;
    }
    const res = await fetch(`${base}/api/demo/session`, { method: 'POST' });
    if (!res.ok) throw new Error('Unable to start demo session on server.');
    const data = await res.json();
    authToken = data.token;
    await chrome.storage?.local?.set?.({ briefreadyToken: authToken });
    await loadProjects();
  } catch (err) {
    showStatus(err.message || 'Connection failed. Is BriefReady running?', true);
  } finally {
    connectBtn.disabled = false;
  }
});

sendBtn.addEventListener('click', async () => {
  const projectId = projectSelectEl.value;
  const content = contentEl.value.trim();
  if (!projectId || !content) {
    showStatus('Select a project and enter text to capture.', true);
    return;
  }
  sendBtn.disabled = true;
  try {
    const base = apiBaseEl.value.trim().replace(/\/+$/, '');
    const res = await fetch(`${base}/api/projects/${encodeURIComponent(projectId)}/sources`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title: titleEl.value.trim() || 'Browser Extension Capture',
        origin: originEl.value,
        type: 'paste',
        author: 'Chrome Extension',
        content,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Capture failed (${res.status})`);
    contentEl.value = '';
    titleEl.value = '';
    showStatus('Saved to BriefReady Sources! Review & analyze it in the app.');
  } catch (err) {
    showStatus(err.message || 'Failed to save source.', true);
  } finally {
    sendBtn.disabled = false;
  }
});
