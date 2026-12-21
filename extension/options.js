const input = document.getElementById('appUrl');
const status = document.getElementById('status');

chrome.storage.local.get('appUrl', ({ appUrl }) => {
  input.value = appUrl || 'http://localhost:3000';
});

document.getElementById('save').addEventListener('click', async () => {
  await chrome.storage.local.set({ appUrl: input.value.trim().replace(/\/$/, '') });
  status.textContent = 'Saved.';
});
