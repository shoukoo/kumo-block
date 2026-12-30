const activeEl = document.getElementById("active");
const minutesEl = document.getElementById("minutes");

function formatRemaining(ms) {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h}h ${m}m` : `${m}m ${String(s).padStart(2, "0")}s`;
}

async function render() {
  const { lockdownUntil } = await loadSettings();
  const remaining = lockdownUntil - Date.now();
  activeEl.hidden = remaining <= 0;
  if (remaining > 0) {
    activeEl.textContent = `Locked for ${formatRemaining(remaining)}`;
  }
}

async function startLockdown(minutes) {
  if (!(minutes > 0)) return;
  const { lockdownUntil } = await loadSettings();
  // Never shorten an active lockdown, only extend it.
  const until = Math.max(lockdownUntil, Date.now() + minutes * 60_000);
  await browser.storage.local.set({ lockdownUntil: until });
  render();
}

document.querySelectorAll("[data-min]").forEach((btn) => {
  btn.addEventListener("click", () => startLockdown(Number(btn.dataset.min)));
});
document.getElementById("start").addEventListener("click", () => {
  startLockdown(Number(minutesEl.value));
});

render();
setInterval(render, 1000);
