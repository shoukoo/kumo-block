const BLOCKED_SITES = ["x.com", "youtube.com", "reddit.com"];
// 0 = Sunday … 6 = Saturday
const BLOCK_DAYS = [1, 2, 3, 4, 5];
// "HH:MM" 24h. A period whose end is before its start wraps past midnight.
const BLOCK_PERIODS = [{ start: "09:00", end: "17:00" }];

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function isBlockTime(now = new Date()) {
  if (!BLOCK_DAYS.includes(now.getDay())) return false;

  const minutes = now.getHours() * 60 + now.getMinutes();
  return BLOCK_PERIODS.some(({ start, end }) => {
    const s = toMinutes(start);
    const e = toMinutes(end);
    return s <= e ? minutes >= s && minutes < e : minutes >= s || minutes < e;
  });
}

function isBlockedSite(url) {
  const host = new URL(url).hostname;
  return BLOCKED_SITES.some((site) => host === site || host.endsWith("." + site));
}

browser.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (!changeInfo.url || !isBlockedSite(changeInfo.url) || !isBlockTime()) return;

  const blockedPage = browser.runtime.getURL("blocked.html");
  browser.tabs.update(tabId, {
    url: `${blockedPage}?url=${encodeURIComponent(changeInfo.url)}`,
  });
});
