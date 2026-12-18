/* facility settings  */
const TIME_ZONE = "Africa/Lagos";
const h = (hr, min = 0) => hr * 60 + min;
// Days: 0 = Sunday ... 6 = Saturday. Each day lists [open, close] ranges; an empty list means closed.
const DEPARTMENTS = [
  {
    name: "Clinic",
    hours: {
      0: [],
      1: [[h(8), h(18)]],
      2: [[h(8), h(18)]],
      3: [[h(8), h(18)]],
      4: [[h(8), h(18)]],
      5: [[h(8), h(18)]],
      6: [[h(9), h(14)]],
    },
  },
  {
    name: "Pharmacy",
    hours: {
      0: [[h(12), h(18)]],
      1: [[h(8), h(21)]],
      2: [[h(8), h(21)]],
      3: [[h(8), h(21)]],
      4: [[h(8), h(21)]],
      5: [[h(8), h(21)]],
      6: [[h(9), h(20)]],
    },
  },
];
const SOON_MINUTES = 60; // show "closing soon" in the last hour
/* -------------------------------------------------- */

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function fmt(mins) {
  const hr = Math.floor(mins / 60) % 24,
    m = mins % 60;
  return `${hr % 12 || 12}:${String(m).padStart(2, "0")} ${hr < 12 ? "AM" : "PM"}`;
}
function facilityNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t).value;
  return {
    day: SHORT.indexOf(get("weekday")),
    minutes: (+get("hour") % 24) * 60 + +get("minute"),
  };
}
function getStatus(dept, now) {
  const today = dept.hours[now.day] || [];
  const current = today.find(([o, c]) => now.minutes >= o && now.minutes < c);
  if (current) {
    const left = current[1] - now.minutes;
    return {
      state: left <= SOON_MINUTES ? "soon" : "open",
      label: left <= SOON_MINUTES ? "Closing soon" : "Open now",
      detail: `Closes at ${fmt(current[1])}`,
    };
  }
  for (let i = 0; i < 8; i++) {
    const d = (now.day + i) % 7;
    const next = (dept.hours[d] || []).find(([o]) => i > 0 || o > now.minutes);
    if (next) {
      const when = i === 0 ? "today" : i === 1 ? "tomorrow" : DAYS[d];
      return {
        state: "closed",
        label: "Closed",
        detail: `Opens ${when} at ${fmt(next[0])}`,
      };
    }
  }
  return { state: "closed", label: "Closed", detail: "Please call for hours" };
}
function renderStatus() {
  const now = facilityNow();
  document.getElementById("status-list").innerHTML = DEPARTMENTS.map((d) => {
    const s = getStatus(d, now);
    return `<div class="status-row s-${s.state}"><span class="dot ${s.state === "closed" ? "" : s.state}" aria-hidden="true"></span><div><strong>${d.name}: ${s.label}</strong><span>${s.detail}</span></div></div>`;
  }).join("");
  /*document.getElementById("clock").textContent =
*/
    `Local time: ${DAYS[now.day]} ${fmt(now.minutes)}`;
  document
    .querySelectorAll("#hours-body tr")
    .forEach((tr, i) => tr.classList.toggle("today", i === now.day));
}
function renderTable() {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const cell = (dept, d) =>
    (dept.hours[d] || [])
      .map(([o, c]) => `${fmt(o)} to ${fmt(c)}`)
      .join(", ") || "Closed";
  const rows = order.map(
    (d) =>
      `<tr data-day="${d}"><th scope="row">${DAYS[d]}</th>${DEPARTMENTS.map((x) => `<td>${cell(x, d)}</td>`).join("")}</tr>`,
  );
  const body = document.getElementById("hours-body");
  body.innerHTML = rows.join("");
  body
    .querySelectorAll("tr")
    .forEach((tr) => (tr.dataset.day = tr.dataset.day));
}
// Highlight today's row by day number (table starts on Monday)
function markToday() {
  const now = facilityNow();
  document
    .querySelectorAll("#hours-body tr")
    .forEach((tr) => tr.classList.toggle("today", +tr.dataset.day === now.day));
}
function tick() {
  renderStatus();
  markToday();
}
renderTable();
tick();
setInterval(tick, 30000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) tick();
});
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

document.getElementById("enquiry").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const err = document.getElementById("err"),
    done = document.getElementById("done");
  done.hidden = true;
  if (!name || phone.replace(/\D/g, "").length < 7) {
    err.textContent =
      "Please enter your full name and a phone number we can reach you on.";
    err.hidden = false;
    return;
  }
  err.hidden = true;
  done.textContent = `Thank you, ${name}. We have your request and will call ${phone} during opening hours.`;
  done.hidden = false;
  e.target.reset();
});

// ---------- Mobile menu (hamburger) ----------
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.getElementById("nav-links");

if (navToggle && navLinks) {
  // Open or close the menu and keep the button's accessibility labels in sync
  const setMenu = (open) => {
    navLinks.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  // Tap the hamburger to toggle
  navToggle.addEventListener("click", () => {
    setMenu(!navLinks.classList.contains("open"));
  });

  // Close after a menu link is tapped
  navLinks.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });

  // Close when tapping outside the navbar
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".navbar nav")) setMenu(false);
  });

  // Close with the Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  // Reset if the screen grows to desktop size
  window.matchMedia("(min-width: 761px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });
}