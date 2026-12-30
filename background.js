function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function isBlockTime({ days, periods }, now = new Date()) {
  if (!days.includes(now.getDay())) return false;

  const minutes = now.getHours() * 60 + now.getMinutes();
  return periods.some(({ start, end }) => {
    const s = toMinutes(start);
    const e = toMinutes(end);
    return s <= e ? minutes >= s && minutes < e : minutes >= s || minutes < e;
  });
}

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
  if (!isBlockedSite(settings, changeInfo.url)) return;
  if (!isBlockTime(settings) && !isLockedDown(settings)) return;

  const blockedPage = browser.runtime.getURL("blocked.html");
  browser.tabs.update(tabId, {
    url: `${blockedPage}?url=${encodeURIComponent(changeInfo.url)}`,
  });
});
