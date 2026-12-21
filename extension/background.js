const DEFAULT_APP_URL = 'http://localhost:3000';

async function appUrl() {
  const stored = await chrome.storage.local.get('appUrl');
  return (stored.appUrl || DEFAULT_APP_URL).replace(/\/$/, '');
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-to-skillshelf',
    title: 'Save to SkillShelf',
    contexts: ['page'],
    documentUrlPatterns: ['https://skills.sh/*', 'https://www.skills.sh/*'],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'save-to-skillshelf' || !tab?.url) return;
  const destination = `${await appUrl()}/save?url=${encodeURIComponent(tab.url)}`;
  await chrome.tabs.create({ url: destination });
});
