function parseEntries(raw) {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const entries = [];

  for (const line of lines) {
    if (!line) continue;
    const parts = line.split(/\s+/); // handles spaces and Excel tabs
    const first = parts[0];

    if (!/^\d{4}$/.test(first)) continue; // keep only 4-digit numbers
    const n = parseInt(first, 10);
    const label = parts.slice(1).join(" ").trim(); // optional second column

    entries.push({ n, label });
  }

  // Deduplicate by (number, label)
  const seen = new Set();
  const unique = [];

  for (const e of entries) {
    const key = `${e.n}||${e.label}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(e);
  }

  // Sort by number, then label
  unique.sort((a, b) => a.n - b.n || a.label.localeCompare(b.label));

  return unique;
}

function toRanges(entries) {
  if (entries.length === 0) return [];

  const ranges = [];
  let start = entries[0];
  let prev = entries[0];

  for (let i = 1; i < entries.length; i++) {
    const cur = entries[i];
    const isConsecutive = cur.n === prev.n + 1 && cur.label === prev.label;

    if (isConsecutive) {
      prev = cur;
      continue;
    }

    ranges.push({ start: start.n, end: prev.n, label: start.label });
    start = cur;
    prev = cur;
  }

  ranges.push({ start: start.n, end: prev.n, label: start.label });
  return ranges;
}

function formatRanges(ranges) {
  return ranges
    .map(({ start, end, label }) => {
      const sa = String(start).padStart(4, "0");
      const sb = String(end).padStart(4, "0");
      const base = `${sa}-${sb}`;
      return label ? `${base} & ${label}` : base;
    })
    .join("\n");
}

function process() {
  const inputEl = document.getElementById("input");
  const outputEl = document.getElementById("output");
  const raw = inputEl.value || "";

  const entries = parseEntries(raw);
  const ranges = toRanges(entries);
  outputEl.value = formatRanges(ranges);
}

document.getElementById("processBtn").addEventListener("click", process);

const SCREENSHOT_BLOCKER_ID = "screenshot-blocker";

function showScreenshotBlocker(durationMs = 10000) {
  const overlay = document.getElementById(SCREENSHOT_BLOCKER_ID);
  if (!overlay) return;

  overlay.classList.add("visible");

  if (showScreenshotBlocker._timeoutId) {
    clearTimeout(showScreenshotBlocker._timeoutId);
  }

  showScreenshotBlocker._timeoutId = setTimeout(() => {
    overlay.classList.remove("visible");
  }, durationMs);
}

function handleScreenshotAttempt(event) {
  const key = event.key;

  const isPrintScreen =
    key === "PrintScreen" ||
    key === "Print Screen" ||
    key === "PrtSc" ||
    key === "PrtScn";

  const isCtrlPrintScreen = isPrintScreen && event.ctrlKey;
  const isAltPrintScreen = isPrintScreen && event.altKey;
  const isMetaPrintScreen = isPrintScreen && event.metaKey; // Windows / Command + PrintScreen

  // Windows Snipping Tool shortcuts (Win+Shift+S / Win+S in some layouts)
  const isWindowsSnip =
    event.metaKey && // On Windows, this is the "Meta" (Win) key
    event.shiftKey &&
    (key === "S" || key === "s");

  // macOS screenshot shortcuts
  const isMacScreenshot =
    event.metaKey &&
    event.shiftKey &&
    (key === "3" || key === "4" || key === "5" || key === "6");

  if (
    isPrintScreen ||
    isCtrlPrintScreen ||
    isAltPrintScreen ||
    isMetaPrintScreen ||
    isWindowsSnip ||
    isMacScreenshot
  ) {
    showScreenshotBlocker();
  }
}

window.addEventListener("keydown", handleScreenshotAttempt);
window.addEventListener("keyup", handleScreenshotAttempt);

let lastHiddenTime = 0;

// Fallback for mobile / hardware buttons: react when tab visibility changes.
// This cannot intercept the actual screenshot, but it can quickly cover the UI.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    lastHiddenTime = performance.now();
    return;
  }

  const now = performance.now();
  if (now - lastHiddenTime < 2000) {
    showScreenshotBlocker();
  }
});

// Note: True OS-level screenshot blocking (e.g., Android FLAG_SECURE or iOS screen capture APIs)
// cannot be enabled from web JavaScript; this app instead uses an overlay and visibility heuristics
// as a best-effort mitigation.