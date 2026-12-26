/* Sobald die App im App Store ist: hier den Link zwischen die Anführungszeichen setzen.
   Beispiel: "https://apps.apple.com/de/app/id1234567890"
   Dann werden aus allen „Bald im App Store“-Schildern von selbst echte Knöpfe. */
const APP_STORE_LINK = "";

const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (ruhig) document.documentElement.classList.add("ruhig");

if (APP_STORE_LINK) $$("[data-laden]").forEach(e => {
  const a = document.createElement("a");
  a.className = e.className; a.href = APP_STORE_LINK; a.textContent = "Im App Store laden";
  e.replaceWith(a);
});

const kopf = $(".kopf");
const rolle = () => kopf.classList.toggle("fest", scrollY > innerHeight * .7);
addEventListener("scroll", rolle, { passive: true }); rolle();

/* ---- Die Wiese: je leiser, desto lebendiger ---- */
(() => {
  const held = $(".held"), regler = $("#laut"), sagt = $("#sagt"), lohn = $(".lohn"), bild = $("#welle"), stift = bild.getContext("2d");
  const GRENZE = 62;
  let laut = 88, gezeigt = 88, da = 0, naechstes = 0, leiseSeit = 0, belohnt = false, angefasst = false, sichtbar = true, start = 0;
  const tiere = () => $$(matchMedia("(max-aspect-ratio:1/1)").matches ? ".wiese.hoch img" : ".wiese.quer img");
  const soll = n => laut > GRENZE ? 0 : Math.round(n * Math.min(1, (1 - laut / GRENZE) * 1.35 + .12));

  function sprich(n) {
    const t = laut > GRENZE ? "Zu laut. Die Tiere laufen davon."
      : belohnt ? "In der App gibt es nach fünf leisen Minuten einen Stern."
      : n === 0 ? "Pst, gleich traut sich das erste Tier heraus." : n === 1 ? "Ein Tier ist schon da." : n + " Tiere sind da.";
    if (sagt.textContent !== t) sagt.textContent = t;
  }
  function stelle() {
    const zuLaut = laut > GRENZE;
    regler.style.setProperty("--stand", laut + "%");
    regler.style.setProperty("--farbe", zuLaut ? "var(--rost)" : "var(--moos)");
    regler.setAttribute("aria-valuetext", zuLaut ? "zu laut" : laut < 25 ? "ganz leise" : "leise");
    held.style.setProperty("--laut", Math.max(0, Math.min(1, (laut - 45) / 45)).toFixed(2));
  }
  function male(zeit) {
    const b = bild.clientWidth, h = bild.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!b) return;
    if (bild.width !== Math.round(b * d)) { bild.width = Math.round(b * d); bild.height = Math.round(h * d); }
    stift.setTransform(d, 0, 0, d, 0, 0); stift.clearRect(0, 0, b, h);
    const hub = Math.pow(gezeigt / 100, 1.5) * h * .46, zack = Math.min(1, Math.max(0, (gezeigt - 30) / 50));
    stift.beginPath();
    for (let x = 0, i = 0; x <= b; x += 7, i++) {
      const rand = Math.sin(Math.PI * x / b), r = Math.sin(i * 12.9 + Math.floor(zeit / 90) * 78.2) * 43758.5;
      const y = h / 2 + rand * (hub * zack * (i % 2 ? 1 : -1) * (.35 + .65 * (r - Math.floor(r))) + (1 - zack) * (2 + hub) * Math.sin(x * .03 + zeit * .0022));
      i ? stift.lineTo(x, y) : stift.moveTo(x, y);
    }
    stift.lineWidth = 3; stift.lineJoin = stift.lineCap = "round"; stift.strokeStyle = laut > GRENZE ? "#b84526" : "#456e30"; stift.stroke();
  }
  function takt(zeit) {
    start ||= zeit;
    if (!angefasst && !ruhig) { // am Anfang zeigt die Wiese von selbst, was sie kann
      const t = Math.min(1, Math.max(0, (zeit - start - 1300) / 3200)), k = t * t * (3 - 2 * t);
      laut = 88 - 76 * k; regler.value = laut; stelle();
      if (t === 1) angefasst = true;
    }
    gezeigt += (laut - gezeigt) * .12;
    const alle = tiere(), ziel = soll(alle.length);
    if (zeit > naechstes && da !== ziel) { da += da < ziel ? 1 : -1; naechstes = zeit + (laut > GRENZE ? 130 : 480); }
    alle.forEach((t, i) => t.classList.toggle("da", i < da));
    if (laut > GRENZE) { leiseSeit = 0; belohnt = false; } else leiseSeit ||= zeit;
    if (!belohnt && leiseSeit && zeit - leiseSeit > 6500 && da === alle.length) belohnt = true;
    lohn.classList.toggle("da", belohnt);
    sprich(da);
    if (!ruhig || !male.fertig) { male(zeit); male.fertig = true; }
    if (sichtbar) requestAnimationFrame(takt);
  }
  regler.addEventListener("input", () => { angefasst = true; laut = +regler.value; male.fertig = false; stelle(); });
  if (ruhig) { angefasst = true; laut = gezeigt = 12; regler.value = 12; }
  stelle();
  new IntersectionObserver(([e]) => { const vorher = sichtbar; sichtbar = e.isIntersecting; if (sichtbar && !vorher) requestAnimationFrame(takt); }).observe(held);
  requestAnimationFrame(takt);
})();

/* ---- Die Linie zeichnet sich, wenn sie ins Bild kommt ---- */
const auge = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add("sicht"); auge.unobserve(e.target); } }), { threshold: .35 });
$$(".zeichnen").forEach(e => auge.observe(e));

/* ---- Welten ---- */
(() => {
  const reiter = $$(".welten [role=tab]"), bilder = $$(".welten .bild"), satz = $("#weltsatz");
  let von = 0, selbst = !ruhig, uhr;
  function zeige(i, fokus) {
    von = (i + reiter.length) % reiter.length;
    reiter.forEach((r, k) => { r.setAttribute("aria-selected", k === von); r.tabIndex = k === von ? 0 : -1; });
    [von, (von + 1) % bilder.length].forEach(k => { const b = bilder[k]; if (b.dataset.src) { b.src = b.dataset.src; delete b.dataset.src; } });
    bilder.forEach((b, k) => b.classList.toggle("an", k === von));
    satz.textContent = reiter[von].dataset.satz;
    satz.setAttribute("aria-labelledby", reiter[von].id);
    if (fokus) reiter[von].focus();
    const l = reiter[von].parentElement;
    if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: reiter[von].offsetLeft - 24, behavior: ruhig ? "auto" : "smooth" });
  }
  reiter.forEach((r, i) => {
    r.addEventListener("click", () => { selbst = false; zeige(i); });
    r.addEventListener("keydown", e => {
      const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (s) { e.preventDefault(); selbst = false; zeige(i + s, true); }
    });
  });
  new IntersectionObserver(([e]) => {
    clearInterval(uhr);
    if (e.isIntersecting) { zeige(von); uhr = setInterval(() => { if (selbst) zeige(von + 1); }, 5200); }
  }, { rootMargin: "200px 0px" }).observe($(".welten"));
})();

/* ---- Der Flug durch die Wolken läuft nur, solange man ihn sieht ---- */
(() => {
  const v = $("#wolkenflug"), k = $("#anhalten");
  let will = !ruhig;
  const los = () => { v.play().catch(() => {}); };
  const schrift = () => { k.textContent = will ? "Bewegung anhalten" : "Abspielen"; };
  new IntersectionObserver(([e]) => { if (e.isIntersecting && will) los(); else v.pause(); }, { threshold: .3 }).observe(v);
  k.addEventListener("click", () => { will = !will; schrift(); will ? los() : v.pause(); });
  schrift();
})();
