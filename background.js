const BLOCKED_SITES = ["x.com", "youtube.com", "reddit.com"];

function isBlocked(url) {
  const host = new URL(url).hostname;
  return BLOCKED_SITES.some((site) => host === site || host.endsWith("." + site));
}

browser.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (!changeInfo.url || !isBlocked(changeInfo.url)) return;

  const blockedPage = browser.runtime.getURL("blocked.html");
  browser.tabs.update(tabId, {
    url: `${blockedPage}?url=${encodeURIComponent(changeInfo.url)}`,
  });
});
