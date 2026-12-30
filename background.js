function isLockedDown({ lockdownUntil }) {
  return Date.now() < lockdownUntil;
}

function isBlockedSite({ sites }, url) {
  const host = new URL(url).hostname;
  return sites.some((site) => host === site || host.endsWith("." + site));
}

browser.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (!changeInfo.url) return;

  const settings = await loadSettings();
  if (!isLockedDown(settings) || !isBlockedSite(settings, changeInfo.url)) return;

  const blockedPage = browser.runtime.getURL("blocked.html");
  browser.tabs.update(tabId, {
    url: `${blockedPage}?url=${encodeURIComponent(changeInfo.url)}`,
  });
});
