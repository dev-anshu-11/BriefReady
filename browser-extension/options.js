const baseUrlEl = document.getElementById('baseUrl');
const saveBtn = document.getElementById('saveBtn');
const disconnectBtn = document.getElementById('disconnectBtn');
const msgEl = document.getElementById('msg');

chrome.storage.local.get(['briefreadyBaseUrl']).then((stored) => {
  if (stored?.briefreadyBaseUrl) baseUrlEl.value = stored.briefreadyBaseUrl;
});

saveBtn.addEventListener('click', async () => {
  const url = baseUrlEl.value.trim().replace(/\/+$/, '');
  await chrome.storage.local.set({ briefreadyBaseUrl: url });
  msgEl.textContent = 'Server URL saved.';
});

disconnectBtn.addEventListener('click', async () => {
  await chrome.storage.local.remove(['briefreadyToken']);
  chrome.runtime.sendMessage({ type: 'BRIEFREADY_CLEAR_BADGE' });
  msgEl.textContent = 'Extension disconnected. Stored session token removed.';
});
