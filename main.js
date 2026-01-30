function parseNumbers(raw) {
  const tokens = raw.split(/[\s,;]+/).filter(Boolean);
  const nums = [];

  for (const t of tokens) {
    const trimmed = t.trim();
    if (!/^\d{4}$/.test(trimmed)) continue; // keep only 4-digit numbers
    nums.push(parseInt(trimmed, 10));
  }

  return [...new Set(nums)].sort((a, b) => a - b);
}

function toRanges(numbers) {
  if (numbers.length === 0) return [];

  const ranges = [];
  let start = numbers[0];
  let prev = numbers[0];

  for (let i = 1; i < numbers.length; i++) {
    const n = numbers[i];
    if (n === prev + 1) {
      prev = n;
      continue;
    }
    ranges.push([start, prev]);
    start = n;
    prev = n;
  }
  ranges.push([start, prev]);
  return ranges;
}

function formatRanges(ranges) {
  return ranges
    .map(([a, b]) => {
      const sa = String(a).padStart(4, "0");
      const sb = String(b).padStart(4, "0");
      return `${sa}-${sb}`;
    })
    .join("\n");
}

function process() {
  const inputEl = document.getElementById("input");
  const outputEl = document.getElementById("output");
  const raw = inputEl.value || "";

  const nums = parseNumbers(raw);
  const ranges = toRanges(nums);
  outputEl.value = formatRanges(ranges);
}

document.getElementById("processBtn").addEventListener("click", process);