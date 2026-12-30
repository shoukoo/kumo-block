const DEFAULT_SETTINGS = {
  sites: ["x.com", "youtube.com", "reddit.com"],
  // Epoch ms; sites are blocked until this time.
  lockdownUntil: 0,
};

function loadSettings() {
  return browser.storage.local.get(DEFAULT_SETTINGS);
}
