const $ = (id) => document.getElementById(id);
const money = (n) =>
  "₪" + Number(n || 0).toLocaleString("en-IL", { maximumFractionDigits: 2 });
const toDate = (s) => new Date(s + "T12:00:00");
const dateFmt = (s) =>
  toDate(s).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
const fmtHours = (n) => String(Math.round(Number(n || 0) * 100) / 100);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ]),
  );
const plural = (n) => `${n} shift${n === 1 ? "" : "s"}`;
const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const seed = [];
let stored = null;
try {
  stored = JSON.parse(localStorage.getItem("japanikaTips"));
} catch (e) {
  localStorage.setItem(
    "japanikaTipsDamaged",
    localStorage.getItem("japanikaTips"),
  );
}
let shifts = Array.isArray(stored) ? stored : seed,
  goal = Number(localStorage.getItem("japanikaGoal")) || 3000,
  toastTimer,
  armed;

const renameLunch = () => {
  if (getTypes().includes("Lunch")) return;
  shifts.forEach((x) => {
    if (x.type === "Lunch") x.type = "Morning";
  });
};
renameLunch();
const sum = (a) => a.reduce((s, x) => s + Number(x.amount), 0);
const hoursOf = (a) => a.reduce((s, x) => s + Number(x.hours), 0);
const avg = (a) => (a.length ? sum(a) / a.length : 0);
const rate = (a) => (hoursOf(a) ? sum(a) / hoursOf(a) : 0);
const inMonth = (key) => shifts.filter((x) => x.date.startsWith(key));
const sorted = () => [...shifts].sort((a, b) => b.date.localeCompare(a.date));
const byAmount = (a) => [...a].sort((x, y) => y.amount - x.amount);
function save() {
  localStorage.setItem("japanikaTips", JSON.stringify(shifts));
  localStorage.setItem("japanikaGoal", goal);
}
function showToast(s) {
  $("toast").textContent = s;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}
function countUp(el, to, delay = 0) {
  if (
    read("japanikaCalm", "") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    el.textContent = money(to);
    return;
  }
  el.textContent = money(0);
  let start;
  const step = (t) => {
    start ??= t + delay;
    const p = Math.min(1, Math.max(0, (t - start) / 800));
    el.textContent = money(p < 1 ? Math.round(to * (1 - (1 - p) ** 3)) : to);
    if (p < 1) el.run = requestAnimationFrame(step);
  };
  cancelAnimationFrame(el.run);
  el.run = requestAnimationFrame(step);
}

function render(intro) {
  const now = new Date(),
    month = inMonth(localISO(now).slice(0, 7)),
    prev = inMonth(
      localISO(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7),
    ),
    mTotal = sum(month);
  countUp($("allTime"), mTotal, intro ? 1500 : 0);
  $("allTimeSub").textContent = `All time: ${money(sum(shifts))} · ${plural(
    shifts.length,
  )}`;
  $("avgAll").textContent = money(avg(month));
  $("monthTotal").textContent = money(mTotal);
  $("monthShiftCount").textContent = prev.length
    ? `${plural(month.length)} · last month ${money(sum(prev))}`
    : plural(month.length);
  $("hourRate").textContent = money(rate(month));
  $("hoursTotal").textContent = fmtHours(hoursOf(month)) + "h";
  $("bestShift").textContent =
    "Best shift: " + money(byAmount(month)[0]?.amount);
  $("goalInput").value = goal;
  $("goalText").innerHTML = `${money(mTotal)} <span>of ${money(goal)}</span>`;
  const pct = (mTotal / goal) * 100,
    left = Math.max(0, goal - mTotal),
    daysLeft =
      new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() -
      now.getDate() +
      1;
  $("goalPct").textContent = Math.floor(pct) + "%";
  $("goalBar").style.width = Math.min(100, pct) + "%";
  $("goalRemaining").textContent = money(left) + " to go";
  $("goalPace").textContent = left
    ? `${money(Math.ceil(left / daysLeft))} a day for ${daysLeft} day${
        daysLeft === 1 ? "" : "s"
      }`
    : "Goal reached!";
  $("recentList").innerHTML =
    sorted()
      .slice(0, 4)
      .map(
        (x) =>
          `<div class="recent-row"><div class="date-chip"><b>${toDate(
            x.date,
          ).getDate()}</b><small>${toDate(x.date).toLocaleDateString("en", {
            month: "short",
          })}</small></div><div class="recent-info"><b>${esc(
            x.type,
          )}</b><small>${dateFmt(x.date)} · ${fmtHours(
            x.hours,
          )} hours</small></div><b class="recent-amount">${money(
            x.amount,
          )}</b></div>`,
      )
      .join("") ||
    '<div class="empty">No shifts yet. Add your first shift.</div>';
  renderWeekdays();
  renderMonthFilter();
  renderHistory();
  renderInsights();
}
function renderWeekdays() {
  const groups = dayNames.map((d, i) =>
      shifts.filter((x) => toDate(x.date).getDay() === i),
    ),
    max = Math.max(1, ...groups.map(avg));
  $("weekdayChart").innerHTML = dayNames
    .map(
      (d, i) =>
        `<div class="weekday-row"><span>${d.slice(
          0,
          3,
        )}</span><div class="weekday-track"><i style="width:${
          (avg(groups[i]) / max) * 100
        }%"></i></div><b>${
          groups[i].length ? money(Math.round(avg(groups[i]))) : "—"
        }</b></div>`,
    )
    .join("");
}
function renderMonthFilter() {
  const old = $("monthFilter").value,
    months = [...new Set(shifts.map((x) => x.date.slice(0, 7)))]
      .sort()
      .reverse();
  $("monthFilter").innerHTML =
    '<option value="all">All months</option>' +
    months
      .map(
        (m) =>
          `<option value="${m}">${toDate(m + "-02").toLocaleDateString("en", {
            month: "long",
            year: "numeric",
          })}</option>`,
      )
      .join("");
  $("monthFilter").value = months.includes(old) ? old : "all";
}
const PAGE = 50;
let shown = PAGE;
function renderHistory() {
  const m = $("monthFilter").value,
    list = sorted().filter((x) => m === "all" || x.date.startsWith(m));
  $("historyBody").innerHTML =
    list
      .slice(0, shown)
      .map(
        (x) =>
          `<details class="shift"><summary><div class="date-chip"><b>${toDate(
            x.date,
          ).getDate()}</b><small>${toDate(x.date).toLocaleDateString("en", {
            month: "short",
          })}</small></div><div class="recent-info"><b>${esc(
            x.type,
          )}</b><small>${toDate(x.date).toLocaleDateString("en", {
            weekday: "long",
          })} · ${fmtHours(
            x.hours,
          )} hours</small></div><div class="shift-pay"><b>${money(
            x.amount,
          )}</b><small>${money(
            rate([x]),
          )} / hour</small></div></summary><div class="shift-more"><p>${dateFmt(
            x.date,
          )}${
            x.notes ? "<br>" + esc(x.notes) : ""
          }</p><div class="row-actions"><button class="mini-btn" data-edit="${esc(
            x.id,
          )}">Edit</button><button class="mini-btn delete" data-delete="${esc(
            x.id,
          )}">Delete</button></div></div></details>`,
      )
      .join("") ||
    '<div class="empty">No shifts here yet. Use Add shift to log one.</div>';
  if (list.length > shown)
    $("historyBody").insertAdjacentHTML(
      "beforeend",
      `<button type="button" class="ghost more" data-more>Show more (${
        list.length - shown
      } left)</button>`,
    );
  $("historyFoot").textContent = `${plural(list.length)} · ${money(
    sum(list),
  )} total tips`;
}
function renderInsights() {
  const a = shifts.map((x) => Number(x.amount)).sort((x, y) => x - y),
    n = a.length;
  $("medianTip").textContent = money(
    n ? (a[Math.floor((n - 1) / 2)] + a[Math.floor(n / 2)]) / 2 : 0,
  );
  $("bestTip").textContent = money(n ? a[n - 1] : 0);
  // Sunday-based calendar weeks from the first logged shift to the last
  const week = (s) => {
      const d = toDate(s);
      d.setDate(d.getDate() - d.getDay());
      return d;
    },
    dates = shifts.map((x) => x.date).sort();
  const weeks = n
    ? Math.round((week(dates[n - 1]) - week(dates[0])) / 604800000) + 1
    : 0;
  $("perWeek").textContent = weeks ? (n / weeks).toFixed(1) : "0";
  const ranges = [
    ["Under ₪100", 0, 100],
    ["₪100–199", 100, 200],
    ["₪200–299", 200, 300],
    ["₪300–499", 300, 500],
    ["₪500+", 500, Infinity],
  ];
  $("brackets").innerHTML = ranges
    .map(([name, lo, hi]) => {
      const c = shifts.filter((x) => x.amount >= lo && x.amount < hi).length,
        p = n ? (c / n) * 100 : 0;
      return `<div class="bar-item"><span>${name}</span><div class="weekday-track"><i style="width:${p}%"></i></div><b>${c} · ${Math.round(
        p,
      )}%</b></div>`;
    })
    .join("");
  const isWeekend = (x) => toDate(x.date).getDay() >= 5,
    line = (label, g) =>
      `<div class="weekend-line"><span>${label}<small>${plural(
        g.length,
      )}, ${money(sum(g))} total</small></span><b>${money(
        avg(g),
      )} avg<small>${money(rate(g))} / hour</small></b></div>`;
  $("weekendStats").innerHTML =
    line("Weekend (Fri–Sat)", shifts.filter(isWeekend)) +
    line(
      "Weekdays (Sun–Thu)",
      shifts.filter((x) => !isWeekend(x)),
    );
  $("topShifts").innerHTML =
    byAmount(shifts)
      .slice(0, 5)
      .map(
        (x, i) =>
          `<div class="top-line"><span>${dateFmt(x.date)} · ${esc(
            x.type,
          )}</span><b>${money(x.amount)}</b></div>`,
      )
      .join("") || '<div class="empty">No data yet.</div>';
}
function openModal(x) {
  $("shiftForm").reset();
  $("editId").value = x?.id || "";
  $("modalTitle").textContent = x ? "Edit shift" : "Add a shift";
  $("dateInput").value = x?.date || localISO();
  $("amountInput").value = x?.amount ?? "";
  const type = $("typeInput");
  type.querySelectorAll("[data-old]").forEach((o) => o.remove());
  type.value = x?.type || read("japanikaType", "Early Evening");
  if (!type.value) {
    if (x) {
      const o = new Option(x.type);
      o.dataset.old = 1;
      type.add(o);
      type.value = x.type;
    } else type.value = getTypes()[0];
  }
  $("hoursInput").value = x?.hours ?? "";
  $("notesInput").value = x?.notes || "";
  $("modal").classList.add("open");
}
const closeModal = () => $("modal").classList.remove("open");
function navigate(view) {
  document
    .querySelectorAll(".view")
    .forEach((x) => x.classList.toggle("active-view", x.id === view));
  document
    .querySelectorAll(".nav")
    .forEach((x) => x.classList.toggle("active", x.dataset.view === view));
  $("pageTitle").textContent = {
    overview: "Overview",
    history: "Shift history",
    insights: "Insights",
    settings: "Settings",
  }[view];
  scrollTo(0, 0);
}
const palettes = {
  Olive: ["40,48,28", "50,61,37", "154,126,59", "210,207,154"],
  Ocean: ["18,36,48", "27,52,68", "64,137,160", "188,224,230"],
  Plum: ["42,28,48", "58,39,66", "154,92,150", "229,204,226"],
  Cherry: ["50,24,28", "69,33,39", "178,83,83", "240,208,192"],
  Charcoal: ["30,32,36", "45,48,54", "120,132,150", "218,222,230"],
  Sunset: ["48,32,22", "68,45,30", "196,112,48", "244,214,172"],
};
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const read = (k, d) => localStorage.getItem(k) || d;
let mode = read("japanikaThemeV2", "dark"),
  black = read("japanikaBlack", "") === "1",
  color = read("japanikaColor", "Olive");
function applyLook() {
  const root = document.documentElement;
  if (!palettes[color]) color = "Olive";
  ["olive", "moss", "gold", "cream"].forEach((n, i) =>
    root.style.setProperty("--" + n, `rgb(${palettes[color][i]})`),
  );
  const theme =
    mode === "system" ? (systemDark.matches ? "dark" : "light") : mode;
  root.dataset.theme = theme;
  root.toggleAttribute("data-black", black && theme === "dark");
  document.querySelector("meta[name=theme-color]").content =
    black && theme === "dark"
      ? "#000000"
      : theme === "dark"
      ? `rgb(${palettes[color][0]})`
      : "#ebe9cf";
  $("blackToggle").checked = black;
  $("themeSelect").value = mode;
  $("swatches").innerHTML = Object.entries(palettes)
    .map(
      ([n, p]) =>
        `<button type="button" class="swatch" data-color="${n}" aria-pressed="${
          n === color
        }"><i style="background:linear-gradient(135deg,rgb(${p[1]}) 50%,rgb(${
          p[2]
        }) 50%)"></i>${n}</button>`,
    )
    .join("");
  localStorage.setItem("japanikaThemeV2", mode);
  localStorage.setItem("japanikaBlack", black ? "1" : "");
  localStorage.setItem("japanikaColor", color);
}

document
  .querySelectorAll(".nav")
  .forEach((b) => (b.onclick = () => navigate(b.dataset.view)));
document
  .querySelectorAll("[data-goto]")
  .forEach((b) => (b.onclick = () => navigate(b.dataset.goto)));
$("addTop").onclick = () => openModal();
$("closeModal").onclick = $("cancelModal").onclick = closeModal;
$("modal").onclick = (e) => {
  if (e.target === $("modal")) closeModal();
};
$("shiftForm").onsubmit = (e) => {
  e.preventDefault();
  const id = $("editId").value,
    hours = Number($("hoursInput").value);
  if (!(hours > 0 && hours <= 24)) {
    $("hoursInput").setCustomValidity("Enter more than 0 and up to 24 hours.");
    $("hoursInput").reportValidity();
    return;
  }
  const x = {
    id: id || Date.now().toString(36) + Math.random().toString(36).slice(2),
    date: $("dateInput").value,
    amount: Number($("amountInput").value),
    type: $("typeInput").value,
    hours: Math.round(hours * 100) / 100,
    notes: $("notesInput").value.trim(),
  };
  shifts = id ? shifts.map((s) => (s.id === id ? x : s)) : [...shifts, x];
  save();
  render();
  closeModal();
  showToast(id ? "Shift updated" : "Shift saved");
};
$("historyBody").onclick = (e) => {
  if (e.target.closest("[data-more]")) {
    shown += PAGE;
    renderHistory();
    return;
  }
  const edit = e.target.closest("[data-edit]"),
    del = e.target.closest("[data-delete]");
  if (edit) openModal(shifts.find((x) => x.id === edit.dataset.edit));
  if (!del) return;
  if (armed !== del) {
    if (armed) armed.textContent = "Delete";
    armed = del;
    del.textContent = "Tap again to delete";
    return;
  }
  shifts = shifts.filter((x) => x.id !== del.dataset.delete);
  save();
  render();
  showToast("Shift deleted");
};
$("monthFilter").onchange = () => {
  shown = PAGE;
  renderHistory();
};
$("goalInput").onchange = () => {
  goal = Math.max(1, Number($("goalInput").value) || 3000);
  save();
  render();
  showToast("Monthly goal updated");
};
$("hoursInput").oninput = () => $("hoursInput").setCustomValidity("");
$("settingsBtn").onclick = () =>
  navigate(
    $("settings").classList.contains("active-view") ? "overview" : "settings",
  );
$("blackToggle").onchange = (e) => {
  black = e.target.checked;
  if (black) mode = "dark";
  applyLook();
};
$("themeSelect").onchange = (e) => {
  mode = e.target.value;
  if (mode === "light") black = false;
  applyLook();
};
systemDark.addEventListener("change", applyLook);
$("swatches").onclick = (e) => {
  const b = e.target.closest("[data-color]");
  if (b) {
    color = b.dataset.color;
    applyLook();
  }
};
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
});
applyLook();
$("todayLabel").textContent = new Date().toLocaleDateString("en", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const splashCopy = $("splash").cloneNode(true);
const splashOn = read("japanikaSplash", "1") === "1";
if (!splashOn) $("splash").remove();
else setTimeout(() => $("splash")?.remove(), 2100);

// Settings
$("defaultType").innerHTML = $("typeInput").innerHTML;
function syncPrefs() {
  fillTypes();
  $("defaultType").value = read("japanikaType", "Early Evening");
  if (!$("defaultType").value) $("defaultType").value = getTypes()[0];
  $("splashToggle").checked = read("japanikaSplash", "1") === "1";
  $("calmToggle").checked = !!read("japanikaCalm", "");
  document.documentElement.toggleAttribute(
    "data-calm",
    $("calmToggle").checked,
  );
}
$("defaultType").onchange = (e) =>
  localStorage.setItem("japanikaType", e.target.value);
$("splashToggle").onchange = (e) =>
  localStorage.setItem("japanikaSplash", e.target.checked ? "1" : "0");
$("calmToggle").onchange = (e) => {
  localStorage.setItem("japanikaCalm", e.target.checked ? "1" : "");
  syncPrefs();
};
function resetSettings() {
  ["japanikaType", "japanikaTypes", "japanikaSplash", "japanikaCalm"].forEach(
    (k) => localStorage.removeItem(k),
  );
  mode = "dark";
  black = false;
  color = "Olive";
  applyLook();
  syncPrefs();
}
let resetArmed;
$("resetBtn").onclick = () => {
  const t = $("resetBtn").querySelector("small");
  if (!resetArmed) {
    resetArmed = setTimeout(() => {
      resetArmed = 0;
      t.textContent = "Shifts and goal are kept";
    }, 4000);
    t.textContent = "Tap again to reset";
    return;
  }
  clearTimeout(resetArmed);
  resetArmed = 0;
  t.textContent = "Shifts and goal are kept";
  resetSettings();
  showToast("Settings reset");
};
const hide = () =>
  document
    .querySelectorAll("#backupModal,#wipeModal")
    .forEach((m) => m.classList.remove("open"));
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = hide));
const HEADER = "JTIPS1\n";
const backup = () =>
  HEADER +
  JSON.stringify({
    app: "japanika",
    goal,
    shifts,
    settings: {
      mode,
      black,
      color,
      type: read("japanikaType", "Early Evening"),
      types: getTypes(),
      splash: read("japanikaSplash", "1") === "1",
      calm: !!read("japanikaCalm", ""),
    },
  });
function restoreSettings(s) {
  if (!s) return;
  if (["system", "light", "dark"].includes(s.mode)) mode = s.mode;
  black = !!s.black;
  if (Object.hasOwn(palettes, s.color)) color = s.color;
  if (validTypes(s.types))
    localStorage.setItem("japanikaTypes", JSON.stringify(s.types));
  if (getTypes().includes(s.type)) localStorage.setItem("japanikaType", s.type);
  localStorage.setItem("japanikaSplash", s.splash === false ? "0" : "1");
  localStorage.setItem("japanikaCalm", s.calm ? "1" : "");
  applyLook();
  syncPrefs();
}
function openBackup(restore) {
  $("backupTitle").textContent = restore ? "Restore backup" : "Export backup";
  $("backupHelp").textContent = restore
    ? "Choose a .jtips file (old .json backups work too) or paste the text. This replaces your current shifts, goal and settings."
    : "Save a .jtips file to your phone, share it, or copy the text.";
  $("backupText").value = restore ? "" : backup();
  $("backupText").readOnly = !restore;
  $("backupFile").value = "";
  $("backupFile").hidden = !restore;
  $("downloadBtn").hidden = $("shareBtn").hidden = restore;
  $("backupGo").textContent = restore ? "Restore" : "Copy";
  $("backupGo").onclick = restore ? doRestore : doCopy;
  $("backupModal").classList.add("open");
}
async function doCopy() {
  try {
    await navigator.clipboard.writeText($("backupText").value);
  } catch (e) {
    $("backupText").select();
    if (!document.execCommand("copy"))
      return showToast("Select the text and copy it");
  }
  showToast("Backup copied");
}
function doRestore() {
  try {
    const d = JSON.parse(
      $("backupText")
        .value.trim()
        .replace(/^JTIPS1\s*/, ""),
    );
    const ok =
      d.app === "japanika" &&
      d.goal > 0 &&
      Array.isArray(d.shifts) &&
      d.shifts.every(
        (x) =>
          /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x.date) &&
          typeof x.id === "string" &&
          typeof x.type === "string" &&
          Number.isFinite(x.amount) &&
          x.amount >= 0 &&
          x.hours > 0 &&
          x.hours <= 24,
      );
    if (!ok) throw 0;
    shifts = d.shifts;
    renameLunch();
    goal = Number(d.goal);
    save();
    restoreSettings(d.settings);
    render();
    hide();
    showToast(`Restored ${plural(shifts.length)}`);
  } catch (e) {
    showToast("That is not a valid backup");
  }
}
$("exportBtn").onclick = () => openBackup(false);
$("importBtn").onclick = () => openBackup(true);
$("backupFile").onchange = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    // File.text() is supported by modern browsers; FileReader is a fallback
    // for Android WebViews and document providers that expose older File APIs.
    const contents =
      typeof file.text === "function"
        ? await file.text()
        : await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ""));
            reader.onerror = () =>
              reject(reader.error || new Error("File read failed"));
            reader.readAsText(file);
          });
    $("backupText").value = contents;
    showToast("Backup file loaded. Tap Restore to continue.");
  } catch (err) {
    console.error("Could not read backup file:", err);
    showToast("Could not read that backup file");
  }
};
const fileName = () =>
  `tips-${localISO()}-${new Date()
    .toTimeString()
    .slice(0, 8)
    .replace(/:/g, "")}.jtips`;
async function saveFile(share) {
  const name = fileName();
  const cap = window.Capacitor;

  if (cap?.isNativePlatform?.()) {
    try {
      // These plugin objects are bundled from the installed npm packages
      // by build-android.sh and exposed before this file loads.
      const plugins = window.JapanikaCapacitorPlugins;
      const Filesystem = plugins?.Filesystem;
      const Share = plugins?.Share;

      if (!Filesystem) {
        throw new Error("Filesystem plugin was not loaded. Rebuild the APK.");
      }
      if (share && !Share) {
        throw new Error("Share plugin was not loaded. Rebuild the APK.");
      }

      const { uri } = await Filesystem.writeFile({
        path: share ? name : "TipBackups/" + name,
        data: backup(),
        directory: share ? "CACHE" : "DOCUMENTS",
        encoding: "utf8",
        recursive: true,
      });

      if (share) {
        await Share.share({
          title: name,
          files: [uri],
          dialogTitle: "Share backup",
        });
      } else {
        showToast("Backup saved in Documents/TipBackups");
      }
    } catch (err) {
      console.error("Backup export failed:", err);
      const message = String(err?.message || err || "");
      if (!/cancel/i.test(message)) {
        const action = share
          ? "Could not share backup"
          : "Could not save backup";
        showToast(`${action}: ${message || "unknown error"}`);
      }
    }
    return;
  }

  try {
    const file = new File([backup()], name, {
      type: "application/octet-stream",
    });
    if (share) {
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: name });
      } else {
        showToast("Sharing is not available in this browser");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("Backup download started");
  } catch (err) {
    console.error("Backup download failed:", err);
    showToast("Could not download backup");
  }
}
$("downloadBtn").onclick = () => saveFile(false);
$("shareBtn").onclick = () => saveFile(true);
$("wipeBtn").onclick = () => {
  $("wipeInfo").textContent = `This erases ${plural(
    shifts.length,
  )} with their notes, your monthly goal and all settings from this device.`;
  $("wipe1").hidden = false;
  $("wipe2").hidden = true;
  $("wipeInput").value = "";
  $("wipeGo").disabled = true;
  $("wipeModal").classList.add("open");
};
$("wipeNext").onclick = () => {
  $("wipe1").hidden = true;
  $("wipe2").hidden = false;
  $("wipeInput").focus();
};
$("wipeInput").oninput = (e) =>
  ($("wipeGo").disabled = e.target.value.trim() !== "DELETE");
$("wipeGo").onclick = () => {
  if ($("wipeInput").value.trim() !== "DELETE") return;
  Object.keys(localStorage)
    .filter((k) => k.startsWith("japanika"))
    .forEach((k) => localStorage.removeItem(k));
  shifts = [];
  goal = 3000;
  save();
  resetSettings();
  render();
  hide();
  showToast("All data deleted");
};
syncPrefs();
render(splashOn);

/* ---------- Custom shift types ---------- */
function validTypes(t) {
  return (
    Array.isArray(t) &&
    t.length > 0 &&
    t.length <= 8 &&
    t.every((n) => typeof n === "string" && n.trim() && n.length <= 24) &&
    new Set(t.map((n) => n.toLowerCase())).size === t.length
  );
}
function getTypes() {
  try {
    const t = JSON.parse(localStorage.getItem("japanikaTypes"));
    if (validTypes(t)) return t;
  } catch (e) {}
  return ["Morning", "Early Evening", "Late Evening"];
}
function fillTypes() {
  const types = getTypes();
  for (const id of ["typeInput", "defaultType"])
    $(id).replaceChildren(...types.map((n) => new Option(n)));
  $("typeList").innerHTML = types
    .map(
      (n, i) =>
        `<div class="type-row"><input value="${esc(
          n,
        )}" maxlength="24" data-rename="${i}" aria-label="Shift type name"><button type="button" class="mini-btn" data-remove="${i}" aria-label="Remove ${esc(
          n,
        )}"${types.length === 1 ? " disabled" : ""}>×</button></div>`,
    )
    .join("");
}
function setTypes(t) {
  if (!validTypes(t)) {
    showToast("Use up to 8 different, non-empty names");
    fillTypes();
    return false;
  }
  localStorage.setItem("japanikaTypes", JSON.stringify(t));
  syncPrefs();
  return true;
}
$("typeList").onchange = (e) => {
  const i = e.target.dataset.rename;
  if (i === undefined) return;
  const types = getTypes(),
    old = types[i],
    name = e.target.value.trim(),
    wasDefault = read("japanikaType", "") === old;
  types[i] = name;
  if (!setTypes(types)) return;
  if (wasDefault) localStorage.setItem("japanikaType", name);
  shifts.forEach((x) => {
    if (x.type === old) x.type = name;
  });
  save();
  syncPrefs();
  render();
  showToast("Shift type renamed");
};
$("typeList").onclick = (e) => {
  const b = e.target.closest("[data-remove]");
  if (b) setTypes(getTypes().filter((n, i) => i !== Number(b.dataset.remove)));
};
$("addType").onclick = () => {
  const name = $("newType").value.trim();
  if (name && setTypes([...getTypes(), name])) $("newType").value = "";
};

/* ---------- Developer options (a hidden menu, not real security) ---------- */
function syncDev() {
  const on = read("japanikaDev", "") === "1";
  $("devSection").hidden = !on;
  $("devLogin").hidden = on;
  if (on) $("devInfo").textContent = diagnostics();
}
function diagnostics() {
  const demo = shifts.filter((x) => String(x.id).startsWith("demo-")).length;
  const size = Object.keys(localStorage)
    .filter((k) => k.startsWith("japanika"))
    .reduce((n, k) => n + new Blob([localStorage.getItem(k)]).size, 0);
  return [
    `Version: ${$("appVersion").textContent}`,
    `Platform: ${
      window.Capacitor?.isNativePlatform?.() ? "Android app" : "Browser"
    }`,
    `File plugins: ${
      window.JapanikaCapacitorPlugins ? "loaded" : "not loaded"
    }`,
    `Shifts: ${shifts.length} (${demo} demo)`,
    `Storage used: ${(size / 1024).toFixed(1)} KB`,
    `Screen: ${innerWidth} × ${innerHeight} @ ${devicePixelRatio}`,
  ].join("\n");
}
$("devUnlock").onclick = () => {
  if ($("devPass").value !== "5113") return showToast("Wrong password");
  $("devPass").value = "";
  localStorage.setItem("japanikaDev", "1");
  syncDev();
  showToast("Developer options unlocked");
};
$("devLock").onclick = () => {
  localStorage.removeItem("japanikaDev");
  syncDev();
};
$("demoAdd").onclick = () => {
  const count = Math.min(
    2000,
    Math.max(1, Math.floor(Number($("demoCount").value)) || 100),
  );
  const types = getTypes(),
    rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1)),
    stamp = Date.now();
  const demo = Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - rand(0, 730));
    return {
      id: `demo-${stamp}-${i}`,
      date: localISO(d),
      amount: rand(20, 700),
      type: types[rand(0, types.length - 1)],
      hours: rand(2, 9),
      notes: "Demo",
    };
  });
  shifts = [...shifts, ...demo];
  save();
  render();
  syncDev();
  showToast(`Added ${count} demo shifts`);
};
$("demoRemove").onclick = () => {
  const before = shifts.length;
  shifts = shifts.filter((x) => !String(x.id).startsWith("demo-"));
  save();
  render();
  syncDev();
  showToast(`Removed ${before - shifts.length} demo shifts`);
};
$("devSplash").onclick = () => {
  const s = splashCopy.cloneNode(true);
  document.body.append(s);
  setTimeout(() => s.remove(), 2100);
};
$("devCopy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(diagnostics());
    showToast("Diagnostics copied");
  } catch (e) {
    showToast("Could not copy");
  }
};
$("settingsBtn").addEventListener("click", syncDev);
$("wipeGo").addEventListener("click", syncDev);
syncDev();
