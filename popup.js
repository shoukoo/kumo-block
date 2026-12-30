const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PERIOD_RE = /^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/;

const activeEl = document.getElementById("active");
const minutesEl = document.getElementById("minutes");
const settingsEl = document.getElementById("settings");
const sitesEl = document.getElementById("sites");
const daysEl = document.getElementById("days");
const periodsEl = document.getElementById("periods");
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
  if (locked) activeEl.textContent = `Locked for ${formatRemaining(remaining)}`;

  // Editing the block list mid-lockdown would defeat the lockdown.
  settingsEl.disabled = locked;
  if (locked) showStatus("Settings are locked until the lockdown ends.");
  else if (statusEl.dataset.locked) showStatus("");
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

DAY_NAMES.forEach((name, i) => {
  const label = document.createElement("label");
  label.innerHTML = `<input type="checkbox" value="${i}"> ${name}`;
  daysEl.append(label);
});

function lines(text) {
  return text.split("\n").map((l) => l.trim()).filter(Boolean);
}

// "https://www.x.com/home" -> "x.com", so the subdomain match also covers bare x.com
function normalizeSite(site) {
  return site.toLowerCase().replace(/^[a-z]+:\/\//, "").split("/")[0].replace(/^www\./, "");
}

function showStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.className = isError ? "error" : "";
}

async function restoreSettings() {
  const { sites, days, periods } = await loadSettings();
  sitesEl.value = sites.join("\n");
  daysEl.querySelectorAll("input").forEach((box) => {
    box.checked = days.includes(Number(box.value));
  });
  periodsEl.value = periods.map((p) => `${p.start}-${p.end}`).join("\n");
}

// Autosave: the popup closes on any outside click, so there's no reliable moment for a Save button.
async function saveSettings() {
  if (settingsEl.disabled) return;

  const periodLines = lines(periodsEl.value);
  const bad = periodLines.find((l) => !PERIOD_RE.test(l));
  if (bad) return showStatus(`Invalid period: "${bad}" (not saved)`, true);

  await browser.storage.local.set({
    sites: lines(sitesEl.value).map(normalizeSite),
    days: [...daysEl.querySelectorAll("input:checked")].map((b) => Number(b.value)),
    periods: periodLines.map((l) => {
      const [start, end] = l.split("-");
      return { start, end };
    }),
  });
  showStatus("Saved ✓");
}

// --- Wiring ---

document.querySelectorAll("[data-min]").forEach((btn) => {
  btn.addEventListener("click", () => startLockdown(Number(btn.dataset.min)));
});
document.getElementById("start").addEventListener("click", () => {
  startLockdown(Number(minutesEl.value));
});
settingsEl.addEventListener("input", saveSettings);

restoreSettings();
renderLockdown();
setInterval(renderLockdown, 1000);
