const countdownEl = document.getElementById("countdown");
const endsAtEl = document.getElementById("endsAt");
const startEl = document.getElementById("start");
const presetEls = document.querySelectorAll("[data-min]");
let selectedMinutes = 0;
const settingsEl = document.getElementById("settings");
const tagsEl = document.getElementById("tags");
const inputEl = document.getElementById("siteInput");
const statusEl = document.getElementById("status");
let sites = [];

// --- Lockdown ---

async function renderLockdown() {
  const { lockdownUntil } = await loadSettings();
  const remaining = lockdownUntil - Date.now();
  const locked = remaining > 0;

  document.body.classList.toggle("locked", locked);
  if (locked) {
    countdownEl.textContent = formatRemaining(remaining);
    endsAtEl.textContent = `until ${formatClock(lockdownUntil)}`;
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

// --- Site tags ---

// "https://www.x.com/home" -> "x.com", so the subdomain match also covers bare x.com
function normalizeSite(site) {
  return site.toLowerCase().replace(/^[a-z]+:\/\//, "").split("/")[0].replace(/^www\./, "");
}

function showStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.className = isError ? "error" : "";
}

function renderTags() {
  tagsEl.querySelectorAll(".tag").forEach((t) => t.remove());
  sites.forEach((site) => {
    const tag = document.createElement("span");
    tag.className = "tag";
    const name = document.createElement("span");
    name.textContent = site;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.title = `Remove ${site}`;
    remove.addEventListener("click", () => removeSite(site));
    tag.append(name, remove);
    tagsEl.insertBefore(tag, inputEl);
  });
}

// Autosave: the popup closes on any outside click, so there's no reliable moment for a Save button.
async function saveSites() {
  if (settingsEl.disabled) return;
  await browser.storage.local.set({ sites });
  renderTags();
  showStatus("Saved");
}

// Accepts several at once, e.g. a pasted "x.com, reddit.com".
function addFromInput() {
  const added = inputEl.value.split(/[\s,]+/).map(normalizeSite).filter(Boolean);
  if (!added.length) return;

  const bad = added.find((s) => !s.includes("."));
  if (bad) return showStatus(`"${bad}" isn't a site`, true);

  added.forEach((s) => sites.includes(s) || sites.push(s));
  inputEl.value = "";
  saveSites();
}

function removeSite(site) {
  sites = sites.filter((s) => s !== site);
  saveSites();
  inputEl.focus();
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

inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === ",") {
    e.preventDefault();
    addFromInput();
  } else if (e.key === "Backspace" && !inputEl.value && sites.length) {
    removeSite(sites[sites.length - 1]);
  }
});
inputEl.addEventListener("blur", addFromInput);
tagsEl.addEventListener("click", (e) => {
  if (e.target === tagsEl) inputEl.focus();
});

loadSettings().then((settings) => {
  sites = settings.sites;
  renderTags();
});
renderLockdown();
setInterval(renderLockdown, 1000);
