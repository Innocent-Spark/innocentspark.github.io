document.addEventListener("DOMContentLoaded", () => {
  const dataEl = document.getElementById("toronto-self-serve-data");
  if (!dataEl) return;
  const { homes } = JSON.parse(dataEl.textContent);
  const line2 = JSON.parse(document.getElementById("toronto-listings-data").textContent).subwayLine2;
  const cards = new Map([...document.querySelectorAll(".ss-card")].map((c) => [c.dataset.ssId, c]));
  const KEY = "toronto-self-serve-votes";
  let votes = {};
  try { votes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { votes = {}; }
  const pins = new Map();
  let map = null;
  let filter = "all";

  const matches = (h) => {
    if (filter === "subway") return h.subway.walkMin <= 12;
    if (filter === "garden") return h.garden.key === "seen";
    if (filter === "under4") return h.price < 4000;
    if (filter === "furnished") return h.furnishedKey !== "no";
    if (filter === "liked") return votes[h.id] === "yes" || votes[h.id] === "maybe";
    return true;
  };

  function render() {
    let n = 0;
    homes.forEach((h) => {
      const card = cards.get(h.id);
      const show = matches(h);
      const vote = votes[h.id];
      if (show) n += 1;
      card.hidden = !show;
      card.style.display = show ? "" : "none";
      card.classList.toggle("is-no", vote === "no");
      card.querySelectorAll("[data-vote]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vote === vote)));
      const pin = pins.get(h.id);
      if (pin && map) {
        if (show) pin.addTo(map); else map.removeLayer(pin);
        const el = pin.getElement() && pin.getElement().querySelector(".ss-pin");
        if (el) el.className = `ss-pin${vote ? ` is-${vote}` : ""}`;
      }
    });
    document.getElementById("ss-count").textContent = n;
    document.getElementById("ss-empty").hidden = n > 0;
  }

  cards.forEach((card, id) => card.querySelectorAll("[data-vote]").forEach((b) => b.addEventListener("click", () => {
    if (votes[id] === b.dataset.vote) delete votes[id]; else votes[id] = b.dataset.vote;
    try { localStorage.setItem(KEY, JSON.stringify(votes)); } catch (e) { /* marks last until reload */ }
    render();
  })));

  const filterButtons = [...document.querySelectorAll("[data-ss-filter]")];
  filterButtons.forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.ssFilter;
    filterButtons.forEach((x) => { x.classList.toggle("is-selected", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    render();
  }));

  const copyBtn = document.getElementById("ss-copy");
  copyBtn.addEventListener("click", async () => {
    const box = document.getElementById("ss-copy-text");
    const text = ["yes", "maybe", "no"].map((v) => {
      const picked = homes.filter((h) => votes[h.id] === v);
      return picked.length ? `${v[0].toUpperCase()}${v.slice(1)}:\n${picked.map((h) => `- ${h.address}, ${h.priceFormatted} (${h.listingUrl})`).join("\n")}` : "";
    }).filter(Boolean).join("\n\n");
    if (!text) { copyBtn.textContent = "Mark a home first"; setTimeout(() => { copyBtn.textContent = "Copy my picks"; }, 2000); return; }
    box.value = text; box.hidden = false;
    try { await navigator.clipboard.writeText(text); copyBtn.textContent = "Copied"; } catch (e) { box.select(); copyBtn.textContent = "Select and copy below"; }
    setTimeout(() => { copyBtn.textContent = "Copy my picks"; }, 2500);
  });

  function initMap() {
    if (map) { map.invalidateSize(); return; }
    if (!window.L) return;
    map = L.map("ss-map", { scrollWheelZoom: false });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
    L.polyline(line2.map((s) => [s.lat, s.lon]), { color: "#1f8a4c", weight: 4, opacity: 0.75, interactive: false }).addTo(map);
    line2.forEach((s) => L.circleMarker([s.lat, s.lon], { radius: 4, color: "#fff", weight: 2, fillColor: "#1f8a4c", fillOpacity: 1 }).addTo(map).bindTooltip(`${s.name} station`));
    map.fitBounds(homes.map((h) => [h.lat, h.lon]), { padding: [36, 36] });
    homes.forEach((h) => {
      const pin = L.marker([h.lat, h.lon], { title: h.address, icon: L.divIcon({ className: "", html: `<span class="ss-pin">${h.rank}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] }) });
      pin.on("click", () => cards.get(h.id).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
      pin.bindTooltip(`${h.address} · ${h.priceFormatted}`);
      pins.set(h.id, pin);
    });
    render();
  }

  const panel = document.getElementById("panel-self-serve");
  new MutationObserver(() => { if (!panel.hidden) setTimeout(initMap, 50); }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  if (!panel.hidden) initMap();
  render();
});
