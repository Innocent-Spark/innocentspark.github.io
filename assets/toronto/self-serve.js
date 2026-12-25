document.addEventListener("DOMContentLoaded", () => {
  const dataEl = document.getElementById("toronto-self-serve-data");
  if (!dataEl) return;
  const { homes, lines } = JSON.parse(dataEl.textContent);
  const line2 = JSON.parse(document.getElementById("toronto-listings-data").textContent).subwayLine2;
  const cards = new Map([...document.querySelectorAll(".ss-card")].map((c) => [c.dataset.ssId, c]));
  const list = document.getElementById("ss-list");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pins = new Map();
  const only = new Set(["near"]);
  let map = null;

  const tests = {
    near: (h) => h.subway.walkMin <= 15,
    furnished: (h) => h.furnishedKey !== "no",
    garden: (h) => h.garden.key === "seen",
    budget: (h) => h.price > 0 && h.price <= 5500,
  };
  const shown = (h) => h.section === "pick" || (h.section === "year" && [...only].every((k) => tests[k](h)));

  function render() {
    let n = 0;
    homes.forEach((h) => {
      const show = shown(h);
      if (h.section === "year") {
        cards.get(h.id).hidden = !show;
        cards.get(h.id).style.display = show ? "" : "none";
        if (show) n += 1;
      }
      const pin = pins.get(h.id);
      if (pin) { if (show) pin.addTo(map); else map.removeLayer(pin); }
    });
    document.getElementById("ss-count").textContent = n;
    document.getElementById("ss-empty").hidden = n > 0;
  }

  const press = (b, on) => { b.classList.toggle("is-selected", on); b.setAttribute("aria-pressed", String(on)); };

  document.querySelectorAll("[data-ss-only]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.ssOnly;
    if (only.has(k)) only.delete(k); else only.add(k);
    press(b, only.has(k));
    render();
    frameMap();
  }));

  const orderButtons = [...document.querySelectorAll("[data-ss-order]")];
  orderButtons.forEach((b) => b.addEventListener("click", () => {
    orderButtons.forEach((x) => press(x, x === b));
    const num = (c, k) => Number(c.dataset[k]);
    [...list.children]
      .sort((x, y) => (b.dataset.ssOrder === "walk" ? num(x, "walk") - num(y, "walk") : 0) || num(y, "fit") - num(x, "fit"))
      .forEach((c) => list.appendChild(c));
  }));

  // Live Street View loads only when asked for, one at a time.
  let openStreet = null;
  function closeStreet() {
    if (!openStreet) return;
    openStreet.frame.replaceChildren();
    openStreet.frame.hidden = true;
    openStreet.button.setAttribute("aria-expanded", "false");
    openStreet.button.textContent = "See the street here";
    openStreet = null;
  }
  document.querySelectorAll("[data-street]").forEach((button) => button.addEventListener("click", () => {
    const wasOpen = openStreet && openStreet.button === button;
    closeStreet();
    if (wasOpen) return;
    const frame = button.closest(".ss-street").querySelector(".ss-street-frame");
    const view = document.createElement("iframe");
    view.src = button.dataset.street;
    view.title = button.dataset.streetTitle;
    view.allowFullscreen = true;
    view.referrerPolicy = "no-referrer-when-downgrade";
    frame.append(view);
    frame.hidden = false;
    button.setAttribute("aria-expanded", "true");
    button.textContent = "Close the street";
    openStreet = { button, frame };
  }));

  function frameMap() {
    if (!map) return;
    const use = homes.filter(shown).filter((h) => h.lat > 43.625 && h.lat < 43.73 && h.lon > -79.53 && h.lon < -79.29);
    map.fitBounds(use.map((h) => [h.lat, h.lon]), { padding: [24, 24], maxZoom: 14 });
  }

  function initMap() {
    if (map) { map.invalidateSize(); return; }
    if (!window.L) return;
    map = L.map("ss-map", { scrollWheelZoom: false });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
    [{ name: "Line 2", color: "#1f8a4c", stations: line2 }, ...lines].forEach((l) => {
      L.polyline(l.stations.map((s) => [s.lat, s.lon]), { color: l.color, weight: 4, opacity: 0.75, interactive: false }).addTo(map);
      l.stations.forEach((s) => L.circleMarker([s.lat, s.lon], { radius: 4, color: "#fff", weight: 2, fillColor: l.color, fillOpacity: 1 }).addTo(map).bindTooltip(`${s.name}, ${l.name}`));
    });
    homes.filter((h) => h.section === "pick" || h.section === "year").forEach((h) => {
      const size = h.section === "pick" ? 30 : 24;
      const pin = L.marker([h.lat, h.lon], { title: h.address, icon: L.divIcon({ className: "", html: `<span class="ss-pin is-${h.section}">${h.num}</span>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2] }), zIndexOffset: h.section === "pick" ? 1000 : 0 });
      pin.on("click", () => cards.get(h.id).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }));
      pin.bindTooltip(`${h.address} · ${h.priceFormatted} · ${h.subway.label}`);
      pins.set(h.id, pin);
    });
    frameMap();
    render();
  }

  const panel = document.getElementById("panel-self-serve");
  new MutationObserver(() => { if (!panel.hidden) setTimeout(initMap, 50); }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  if (!panel.hidden) initMap();
  render();
});
