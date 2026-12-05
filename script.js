/* ===== Settings ===== */
const WEDDING_DATE = new Date("2027-08-05T20:00:00");
// Put the couple's WhatsApp number here (international format, digits only, e.g. "38344123456")
// so that RSVP answers are sent to it. Leave empty to only show the thank-you message.
const RSVP_PHONE = "";

/* ===== Envelope intro ===== */
const intro = document.getElementById("intro");
const envelope = document.getElementById("envelope");
let opened = false;

function openEnvelope() {
  if (opened) return;
  opened = true;
  intro.classList.add("opening");
  setTimeout(() => intro.classList.add("reveal-mono"), 1500);
  setTimeout(() => {
    intro.classList.add("gone");
    document.body.classList.remove("locked");
    document.body.classList.add("ready");
    window.scrollTo(0, 0);
  }, 4300);
  setTimeout(() => intro.remove(), 5400);
}
envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEnvelope(); }
});

/* ===== Gold sparkles over the hero ===== */
(function sparkles() {
  const canvas = document.getElementById("sparkles");
  const ctx = canvas.getContext("2d");
  let w, h, dots = [];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((w * h) / 5200);
    dots = Array.from({ length: count }, () => newDot(true));
  }
  function newDot(anywhere) {
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: Math.random() * 1.8 + 0.4,
      vy: -(Math.random() * 0.25 + 0.05),
      vx: (Math.random() - 0.5) * 0.15,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.03 + 0.01,
    };
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.x += d.vx; d.y += d.vy; d.phase += d.speed;
      if (d.y < -10) Object.assign(d, newDot(false));
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(d.phase));
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 4);
      g.addColorStop(0, `rgba(255,226,160,${a})`);
      g.addColorStop(1, "rgba(255,210,130,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 4, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    resize();
    addEventListener("resize", resize);
    frame();
  }
})();

/* ===== Countdown ===== */
const pad = (n) => String(n).padStart(2, "0");
const cd = {
  d: document.getElementById("cd-days"),
  h: document.getElementById("cd-hours"),
  m: document.getElementById("cd-minutes"),
  s: document.getElementById("cd-seconds"),
};
function tick() {
  const diff = Math.max(0, WEDDING_DATE - new Date());
  cd.d.textContent = Math.floor(diff / 86400000);
  cd.h.textContent = pad(Math.floor(diff / 3600000) % 24);
  cd.m.textContent = pad(Math.floor(diff / 60000) % 60);
  cd.s.textContent = pad(Math.floor(diff / 1000) % 60);
}
tick();
setInterval(tick, 1000);

/* ===== Scroll reveal ===== */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.15, rootMargin: "0px 0px -30px 0px" });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* ===== RSVP ===== */
const steps = document.querySelectorAll(".step");
const rsvp = { answer: null, name: "", guests: 1, message: "" };

function go(name) {
  steps.forEach((s) => s.classList.toggle("active", s.dataset.step === name));
}
document.querySelectorAll("[data-go]").forEach((b) =>
  b.addEventListener("click", () => go(b.dataset.go))
);

document.querySelectorAll(".choice").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".choice").forEach((c) => c.classList.remove("selected"));
    btn.classList.add("selected");
    rsvp.answer = btn.dataset.answer;
    document.getElementById("guestBlock").style.display = rsvp.answer === "yes" ? "" : "none";
    setTimeout(() => go("one"), 250);
  });
});

const countEl = document.getElementById("guestCount");
const minus = document.getElementById("minus");
const plus = document.getElementById("plus");
function setGuests(n) {
  rsvp.guests = Math.min(6, Math.max(1, n));
  countEl.textContent = rsvp.guests;
  minus.disabled = rsvp.guests <= 1;
  plus.disabled = rsvp.guests >= 6;
}
minus.addEventListener("click", () => setGuests(rsvp.guests - 1));
plus.addEventListener("click", () => setGuests(rsvp.guests + 1));
setGuests(1);

const nameInput = document.getElementById("guestName");
nameInput.addEventListener("input", () => nameInput.classList.remove("error"));
document.getElementById("toStepTwo").addEventListener("click", () => {
  rsvp.name = nameInput.value.trim();
  if (!rsvp.name) { nameInput.classList.add("error"); nameInput.focus(); return; }
  go("two");
});

document.getElementById("sendRsvp").addEventListener("click", () => {
  rsvp.message = document.getElementById("guestMessage").value.trim();
  try { localStorage.setItem("rsvp-orhidea-uranik", JSON.stringify(rsvp)); } catch (_) {}

  const yes = rsvp.answer === "yes";
  document.getElementById("doneTitle").textContent = yes ? "FALEMINDERIT!" : "NA MUNGONI!";
  document.getElementById("doneText").textContent = yes
    ? `Mezi presim t'ju shohim, ${rsvp.name}!`
    : `Faleminderit që na njoftuat, ${rsvp.name}.`;
  go("done");

  if (RSVP_PHONE) {
    const text =
      `Konfirmim për dasmën e Orhidesë & Uranikut\n` +
      `Emri: ${rsvp.name}\n` +
      `Përgjigja: ${yes ? "PO, do të vij" : "JO, nuk mundem"}\n` +
      (yes ? `Numri i mysafirëve: ${rsvp.guests}\n` : "") +
      (rsvp.message ? `Mesazhi: ${rsvp.message}` : "");
    window.open(`https://wa.me/${RSVP_PHONE}?text=${encodeURIComponent(text)}`, "_blank");
  }
});

/* ===== Share ===== */
const shareBtn = document.getElementById("shareBtn");
const shareText = `Ju ftojmë në dasmën tonë — Orhidea & Uranik, 5 Gusht 2027 ✨ ${location.href.split("#")[0]}`;
shareBtn.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
