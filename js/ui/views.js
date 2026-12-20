/** DOM views: leaderboard rows, score chips, initials slots, keypad. */

export function formatScore(n) {
  const v = Math.round(Number(n) || 0);
  return v.toLocaleString("en-US");
}

const PIECE = "①②③④⑤⑥⑦⑧⑨⑩";

export function rankBadge(rank) {
  return rank < 10 ? PIECE[rank] : String(rank + 1);
}

/**
 * @param {HTMLOListElement} ol
 * @param {Array} entries
 * @param {{highlightId?:string|null, emptyText?:string, big?:boolean}} opts
 */
export function renderLeaderboard(ol, entries, { highlightId = null, emptyText = "NO SCORES YET — BE THE FIRST" } = {}) {
  ol.textContent = "";
  if (!entries || entries.length === 0) {
    const li = document.createElement("li");
    li.className = "lb-empty";
    li.textContent = emptyText;
    ol.appendChild(li);
    return;
  }
  entries.forEach((entry, i) => {
    const li = document.createElement("li");
    if (i === 0) li.classList.add("r1");
    if (i === 1) li.classList.add("r2");
    if (i === 2) li.classList.add("r3");
    if (highlightId && entry.id === highlightId) li.classList.add("is-new");

    const rank = document.createElement("span");
    rank.className = "rank";
    rank.textContent = String(i + 1).padStart(2, "0");

    const init = document.createElement("span");
    init.className = "init";
    init.textContent = entry.initials;
    if (highlightId && entry.id === highlightId) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "NEW";
      init.appendChild(badge);
    }

    const pts = document.createElement("span");
    pts.className = "pts";
    pts.textContent = formatScore(entry.score);

    li.append(rank, init, pts);
    ol.appendChild(li);
  });
}

/** Per-round chips on the score screen (— for rounds the clock ate). */
export function renderChips(container, results, totalRounds) {
  container.textContent = "";
  for (let i = 0; i < totalRounds; i += 1) {
    const r = results[i];
    const chip = document.createElement("div");
    chip.className = "chip";
    if (!r) chip.classList.add("zero");
    if (r && r.tier === "PERFECT") chip.classList.add("perfect");
    const label = document.createElement("span");
    label.textContent = `R${i + 1}`;
    const value = document.createElement("b");
    value.textContent = r ? (r.timedOut ? "—" : `+${r.points}`) : "—";
    chip.append(label, value);
    container.appendChild(chip);
  }
}

export function renderSlots(slots, initials, activeIndex) {
  slots.forEach((slot, i) => {
    slot.textContent = initials[i] || "";
    slot.classList.toggle("filled", Boolean(initials[i]));
    slot.classList.toggle("active", i === activeIndex);
  });
}

/** A–Z arcade keypad: 6 columns, DEL + OK on the last row. */
export function buildKeypad(container, onKey) {
  container.textContent = "";
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  letters.forEach((ch) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "key";
    b.dataset.key = ch.toLowerCase();
    b.dataset.ui = "";
    b.textContent = ch;
    b.setAttribute("aria-label", `Letter ${ch}`);
    b.addEventListener("click", () => onKey(ch.toLowerCase()));
    container.appendChild(b);
  });
  [
    { key: "del", label: "DEL", cls: "key util wide" },
    { key: "ok", label: "OK", cls: "key util wide" },
  ].forEach((spec) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = spec.cls;
    b.dataset.key = spec.key;
    b.dataset.ui = "";
    b.textContent = spec.label;
    b.addEventListener("click", () => onKey(spec.key));
    container.appendChild(b);
  });
}
