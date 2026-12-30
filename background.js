function isLockedDown({ lockdownUntil }) {
  return Date.now() < lockdownUntil;
}

function isBlockedSite({ sites }, url) {
  const host = new URL(url).hostname;
  return sites.some((site) => host === site || host.endsWith("." + site));
}

function blockTab(settings, tab) {
  if (!tab.url || !isLockedDown(settings) || !isBlockedSite(settings, tab.url)) return;

  const blockedPage = browser.runtime.getURL("blocked.html");
  browser.tabs.update(tab.id, {
    url: `${blockedPage}?url=${encodeURIComponent(tab.url)}`,
  });
}

async function blockAllTabs() {
  const settings = await loadSettings();
  const tabs = await browser.tabs.query({});
  tabs.forEach((tab) => blockTab(settings, tab));
}

// A new URL, or a reload (status "loading" with the same URL).
browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!changeInfo.url && changeInfo.status !== "loading") return;
  blockTab(await loadSettings(), tab);
});

// A lockdown just started: catch tabs that were already open.
browser.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.lockdownUntil) blockAllTabs();
});

// Browser restarted mid-lockdown.
blockAllTabs();
