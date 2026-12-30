const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PERIOD_RE = /^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/;

const sitesEl = document.getElementById("sites");
const daysEl = document.getElementById("days");
const periodsEl = document.getElementById("periods");
const statusEl = document.getElementById("status");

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

async function restore() {
  const { sites, days, periods } = await loadSettings();
  sitesEl.value = sites.join("\n");
  daysEl.querySelectorAll("input").forEach((box) => {
    box.checked = days.includes(Number(box.value));
  });
  periodsEl.value = periods.map((p) => `${p.start}-${p.end}`).join("\n");
}

async function save() {
  const periodLines = lines(periodsEl.value);
  const bad = periodLines.find((l) => !PERIOD_RE.test(l));
  if (bad) return showStatus(`Invalid period: "${bad}"`, true);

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

document.getElementById("save").addEventListener("click", save);
restore();
