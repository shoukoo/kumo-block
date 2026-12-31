const url = new URLSearchParams(location.search).get("url");
const countdownEl = document.getElementById("countdown");
const endsAtEl = document.getElementById("endsAt");
try {
  document.getElementById("site").textContent = new URL(url).hostname;
} catch {
  document.getElementById("site").textContent = url;
}

// Only follow http(s) URLs, so a crafted ?url=javascript:... can't run anything.
function canReturn() {
  try {
    return ["http:", "https:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

async function tick() {
  const { lockdownUntil } = await loadSettings();
  const remaining = lockdownUntil - Date.now();
  if (remaining > 0) {
    countdownEl.textContent = formatRemaining(remaining);
    endsAtEl.textContent = `Unlocks at ${formatClock(lockdownUntil)}`;
    return;
  }

  clearInterval(timer);
  if (canReturn()) {
    // replace(), so Back doesn't land on this page again.
    location.replace(url);
  } else {
    countdownEl.textContent = "Lockdown over";
  }
}

const timer = setInterval(tick, 1000);
tick();
