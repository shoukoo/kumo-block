const activeEl = document.getElementById("active");
const controlsEl = document.getElementById("controls");
const startEl = document.getElementById("start");
const presetEls = document.querySelectorAll("[data-min]");
let selectedMinutes = 0;
const settingsEl = document.getElementById("settings");
const sitesEl = document.getElementById("sites");
const statusEl = document.getElementById("status");

// --- Lockdown ---

function formatRemaining(ms) {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h}h ${m}m` : `${m}m ${String(s).padStart(2, "0")}s`;
}

async function renderLockdown() {
  const { lockdownUntil } = await loadSettings();
  const remaining = lockdownUntil - Date.now();
  const locked = remaining > 0;

  activeEl.hidden = !locked;
  controlsEl.hidden = locked;
  if (locked) activeEl.textContent = `Locked for ${formatRemaining(remaining)}`;

  // Editing the block list mid-lockdown would defeat the lockdown.
  settingsEl.disabled = locked;
  if (locked) statusEl.textContent = "Settings are locked until the lockdown ends.";
  else if (statusEl.dataset.locked) statusEl.textContent = "";
  statusEl.dataset.locked = locked ? "1" : "";
}

async function startLockdown(minutes) {
  if (!(minutes > 0)) return;
  const { lockdownUntil } = await loadSettings();
  // Never shorten an active lockdown, only extend it.
  const until = Math.max(lockdownUntil, Date.now() + minutes * 60_000);
  await browser.storage.local.set({ lockdownUntil: until });
  renderLockdown();
}

// --- Settings ---

// "https://www.x.com/home" -> "x.com", so the subdomain match also covers bare x.com
function normalizeSite(site) {
  return site.toLowerCase().replace(/^[a-z]+:\/\//, "").split("/")[0].replace(/^www\./, "");
}

async function restoreSettings() {
  const { sites } = await loadSettings();
  sitesEl.value = sites.join("\n");
}

// Autosave: the popup closes on any outside click, so there's no reliable moment for a Save button.
async function saveSettings() {
  if (settingsEl.disabled) return;

  const sites = sitesEl.value
    .split("\n")
    .map((l) => normalizeSite(l.trim()))
    .filter(Boolean);
  await browser.storage.local.set({ sites });
  statusEl.textContent = "Saved ✓";
}

// --- Wiring ---

presetEls.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedMinutes = Number(btn.dataset.min);
    presetEls.forEach((b) => b.classList.toggle("selected", b === btn));
    startEl.disabled = false;
  });
});
startEl.addEventListener("click", () => startLockdown(selectedMinutes));
settingsEl.addEventListener("input", saveSettings);

restoreSettings();
renderLockdown();
setInterval(renderLockdown, 1000);
