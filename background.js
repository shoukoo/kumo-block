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

// --- Toolbar badge: time left, e.g. "14m" or "2h" ---

async function updateBadge() {
  const { lockdownUntil } = await loadSettings();
  const minutes = Math.ceil((lockdownUntil - Date.now()) / 60_000);

  if (minutes <= 0) {
    browser.action.setBadgeText({ text: "" });
    browser.alarms.clearAll();
    return;
  }

  browser.action.setBadgeText({ text: minutes >= 60 ? `${Math.floor(minutes / 60)}h` : `${minutes}m` });
  // A background setInterval dies when Firefox suspends this script; alarms wake it up.
  browser.alarms.create("tick", { periodInMinutes: 1 });
  browser.alarms.create("end", { when: lockdownUntil });
}

browser.action.setBadgeBackgroundColor({ color: "#f38ba8" });
browser.alarms.onAlarm.addListener(updateBadge);

// --- Startup and lockdown changes ---

// A lockdown just started: catch tabs that were already open.
browser.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !changes.lockdownUntil) return;
  blockAllTabs();
  updateBadge();
});

// Browser restarted mid-lockdown.
blockAllTabs();
updateBadge();
