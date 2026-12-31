const countdownEl = document.getElementById("countdown");
const endsAtEl = document.getElementById("endsAt");
const startEl = document.getElementById("start");
const presetEls = document.querySelectorAll("[data-min]");
let selectedMinutes = 0;
const settingsEl = document.getElementById("settings");
const sitesEl = document.getElementById("sites");
const statusEl = document.getElementById("status");

// --- Lockdown ---

async function renderLockdown() {
  const { lockdownUntil } = await loadSettings();
  const remaining = lockdownUntil - Date.now();
  const locked = remaining > 0;

  document.body.classList.toggle("locked", locked);
  if (locked) {
    countdownEl.textContent = formatRemaining(remaining);
    const time = new Date(lockdownUntil).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    endsAtEl.textContent = `until ${time}`;
  }

  // Editing the block list mid-lockdown would defeat the lockdown.
  settingsEl.disabled = locked;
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
  statusEl.textContent = "Saved";
}

// --- Wiring ---

presetEls.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedMinutes = Number(btn.dataset.min);
    presetEls.forEach((b) => b.classList.toggle("selected", b === btn));
    startEl.disabled = false;
    startEl.textContent = `Lock down for ${btn.textContent}`;
  });
});
startEl.addEventListener("click", () => startLockdown(selectedMinutes));
settingsEl.addEventListener("input", saveSettings);

restoreSettings();
renderLockdown();
setInterval(renderLockdown, 1000);
