const DEFAULT_SETTINGS = {
  sites: ["x.com", "youtube.com", "reddit.com"],
  // Epoch ms; sites are blocked until this time.
  lockdownUntil: 0,
};

function loadSettings() {
  return browser.storage.local.get(DEFAULT_SETTINGS);
}

function formatClock(epochMs) {
  return new Date(epochMs).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatRemaining(ms) {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h}h ${m}m` : `${m}m ${String(s).padStart(2, "0")}s`;
}
