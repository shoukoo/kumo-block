const DEFAULT_SETTINGS = {
  sites: ["x.com", "youtube.com", "reddit.com"],
  // 0 = Sunday … 6 = Saturday
  days: [1, 2, 3, 4, 5],
  // "HH:MM" 24h. A period whose end is before its start wraps past midnight.
  periods: [{ start: "09:00", end: "17:00" }],
};

function loadSettings() {
  return browser.storage.local.get(DEFAULT_SETTINGS);
}
