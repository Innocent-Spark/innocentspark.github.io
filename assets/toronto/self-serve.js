document.addEventListener("DOMContentLoaded", () => {
  const dataEl = document.getElementById("toronto-self-serve-data");
  if (!dataEl) return;
  const { homes, lines } = JSON.parse(dataEl.textContent);
  const line2 = JSON.parse(document.getElementById("toronto-listings-data").textContent).subwayLine2;
  const cards = new Map([...document.querySelectorAll(".ss-card")].map((c) => [c.dataset.ssId, c]));
  const list = document.getElementById("ss-list");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pins = new Map();
  const only = new Set(["office"]);
  let map = null;

  const tests = {
    office: (h) => h.officeMin <= 45,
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
      .sort((x, y) => (b.dataset.ssOrder === "fit" ? 0 : num(x, b.dataset.ssOrder) - num(y, b.dataset.ssOrder)) || num(x, "rank") - num(y, "rank"))
      .forEach((c) => list.appendChild(c));
  }));

  const drawLines = (target) => [{ name: "Line 2", color: "#1f8a4c", stations: line2 }, ...lines].forEach((l) => {
    L.polyline(l.stations.map((s) => [s.lat, s.lon]), { color: l.color, weight: 4, opacity: 0.75, interactive: false }).addTo(target);
    l.stations.forEach((s) => L.circleMarker([s.lat, s.lon], { radius: 4, color: "#fff", weight: 2, fillColor: l.color, fillOpacity: 1 }).addTo(target).bindTooltip(`${s.name}, ${l.name}`));
  });
  const drawTiles = (target) => L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap contributors" }).addTo(target);

  // The map beside Street View: the home, where the photo was taken and which way it looks, and the subway.
  function streetMap(el, note, h) {
    note.textContent = `${h.approx ? "The address isn’t published, so the circle shows the rough area. " : ""}The arrow is where the street photo was taken. ${h.subway.label}.`;
    if (!window.L) { el.remove(); return null; }
    const m = L.map(el, { scrollWheelZoom: false });
    drawTiles(m);
    drawLines(m);
    const home = [h.lat, h.lon];
    if (h.approx) L.circle(home, { radius: 350, color: "#16392d", weight: 2, fillColor: "#16392d", fillOpacity: 0.12, interactive: false }).addTo(m);
    L.marker(home, { title: h.address, icon: L.divIcon({ className: "", html: `<span class="ss-pin is-pick ss-pin-raised">${h.num}</span>`, iconSize: [30, 30], iconAnchor: [15, 46] }) }).addTo(m).bindTooltip(h.address);
    const q = new URL(h.street.url).searchParams;
    const camera = q.get("viewpoint").split(",").map(Number);
    L.marker(camera, { title: "Street photo taken here", zIndexOffset: 500, icon: L.divIcon({ className: "", html: `<span class="ss-camera" style="transform:rotate(${Number(q.get("heading")) || 0}deg)"></span>`, iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(m).bindTooltip("Street photo taken here");
    // Show the station too when it is walkable; otherwise stay close enough to read the streets.
    const points = [home, camera];
    if (h.subway.walkMin <= 20) {
      points.push([h.subway.lat, h.subway.lon]);
      L.marker([h.subway.lat, h.subway.lon], { interactive: false, icon: L.divIcon({ className: "", iconSize: [0, 0] }) }).addTo(m).bindTooltip(h.subway.station, { permanent: true, direction: "top", offset: [0, -4] });
    }
    m.fitBounds(points, { paddingTopLeft: [36, 60], paddingBottomRight: [36, 36], maxZoom: 16 });
    return m;
  }

  // Live Street View loads only when asked for, one at a time.
  let openStreet = null;
  function closeStreet() {
    if (!openStreet) return;
    if (openStreet.where) openStreet.where.remove();
    openStreet.frame.replaceChildren();
    openStreet.frame.hidden = true;
    openStreet.button.setAttribute("aria-expanded", "false");
    openStreet.button.textContent = "See the street and map";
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
    const place = document.createElement("div");
    place.className = "ss-street-map";
    const note = document.createElement("p");
    note.className = "ss-street-note";
    frame.append(view, place, note);
    frame.hidden = false;
    const where = streetMap(place, note, homes.find((h) => h.id === button.closest(".ss-card").dataset.ssId));
    button.setAttribute("aria-expanded", "true");
    button.textContent = "Close";
    openStreet = { button, frame, where };
  }));

  function frameMap() {
    if (!map) return;
    const use = homes.filter(shown).filter((h) => h.lat > 43.625 && h.lat < 43.73 && h.lon > -79.53 && h.lon < -79.29);
    if (!use.length) return;
    // Half a level wider than a tight fit, so the surrounding city is visible.
    const bounds = L.latLngBounds(use.map((h) => [h.lat, h.lon]));
    map.setView(bounds.getCenter(), Math.min(map.getBoundsZoom(bounds, false, L.point(48, 48)), 14) - 0.5);
  }

  function initMap() {
    if (map) { map.invalidateSize(); return; }
    if (!window.L) return;
    map = L.map("ss-map", { scrollWheelZoom: false, zoomSnap: 0.5 });
    drawTiles(map);
    if (window.subwayWalk) fetch("/assets/toronto/subway-walk.json?v=1").then((r) => r.json()).then((d) => window.subwayWalk(map, d)).catch(() => drawLines(map));
    else drawLines(map);
    homes.filter((h) => h.section === "pick" || h.section === "year").forEach((h) => {
      const size = h.section === "pick" ? 30 : 24;
      const pin = L.marker([h.lat, h.lon], { title: h.address, icon: L.divIcon({ className: "", html: `<span class="ss-pin is-${h.section}">${h.num}</span>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2] }), zIndexOffset: h.section === "pick" ? 1000 : 0 });
      pin.on("click", () => cards.get(h.id).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }));
      pin.bindTooltip(`${h.address} · ${h.priceFormatted} · ${h.subway.label}`);
      pins.set(h.id, pin);
    });
    const { refLat, refLon, refTitle } = document.getElementById("ss-map").dataset;
    if (refLat) L.marker([Number(refLat), Number(refLon)], { title: refTitle, zIndexOffset: 1100, icon: L.divIcon({ className: "", html: '<span class="ss-pin is-ref">S</span>', iconSize: [30, 30], iconAnchor: [15, 15] }) })
      .addTo(map).bindTooltip(refTitle)
      .on("click", () => document.getElementById("brief-reference").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }));
    frameMap();
    render();
  }

  const panel = document.getElementById("panel-self-serve");
  new MutationObserver(() => { if (!panel.hidden) setTimeout(initMap, 50); }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  if (!panel.hidden) initMap();
  render();
});
