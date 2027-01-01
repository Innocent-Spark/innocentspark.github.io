document.addEventListener("DOMContentLoaded", () => {
  const homes = JSON.parse(document.getElementById("sl-data").textContent);
  const cards = [...document.querySelectorAll("[data-home]")];
  const OFFICE = [43.6456, -79.395];

  const viewer = document.getElementById("sl-viewer"), image = viewer.querySelector("img"), caption = viewer.querySelector("figcaption");
  let home, at, from;
  const show = (i) => {
    at = (i + home.photos.length) % home.photos.length;
    image.src = home.photos[at].src;
    image.alt = `${home.name}, ${home.photos[at].label}`;
    caption.textContent = `${home.photos[at].label} · ${at + 1} of ${home.photos.length}`;
  };
  cards.forEach((card) => card.querySelectorAll("[data-photo]").forEach((b) => b.addEventListener("click", () => {
    home = homes[card.dataset.home]; from = b; show(Number(b.dataset.photo)); viewer.showModal();
  })));
  viewer.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) show(at + Number(step.dataset.step));
    else if (e.target.closest("[data-close]") || e.target === viewer) viewer.close();
  });
  viewer.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
  viewer.addEventListener("close", () => from && from.focus());

  const walk = fetch("/assets/toronto/subway-walk.json?v=1").then((r) => r.json());
  const short = (h) => h.name.replace(/ (Home|House)$/, "");
  const pin = (spot, text, kind = "") => L.marker(spot, { title: text, icon: L.divIcon({ className: "", iconSize: null, html: `<span class="sl-pin ${kind}">${text}</span>` }) });
  const makeMap = (el) => {
    const map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
    walk.then((d) => { if (map.getContainer().isConnected) window.subwayWalk(map, d); }).catch(() => {});
    return map;
  };

  // Street View and a map side by side, one home at a time.
  let open = null;
  const shut = () => {
    if (!open) return;
    open.map.remove(); open.frame.replaceChildren(); open.box.hidden = true;
    open.button.textContent = "See the street and map"; open.button.setAttribute("aria-expanded", "false"); open = null;
  };
  cards.forEach((card) => card.querySelector("[data-street]").addEventListener("click", (e) => {
    const button = e.currentTarget, again = open && open.button === button;
    shut(); if (again) return;
    const h = homes[card.dataset.home], box = card.querySelector(".sl-street"), frame = box.querySelector(".ss-street-frame");
    const view = document.createElement("iframe");
    view.src = `https://www.google.com/maps?layer=c&cbll=${h.at}&cbp=11,${h.heading},0,0,0&output=svembed`;
    view.title = `Street View, ${h.street}`; view.allowFullscreen = true;
    const place = document.createElement("div"); place.className = "ss-street-map";
    const note = document.createElement("p"); note.className = "ss-street-note"; note.textContent = `This is further along ${h.street}, not the exact house. Walk to the subway: ${h.subway}.`;
    frame.append(view, place, note); box.hidden = false;
    const map = makeMap(place); map.setView(h.at, 15); pin(h.at, short(h)).addTo(map);
    button.textContent = "Close"; button.setAttribute("aria-expanded", "true"); open = { button, box, frame, map };
  }));

  const all = makeMap("sl-map");
  homes.forEach((h) => pin(h.at, short(h)).addTo(all).on("click", () => document.getElementById(h.slug).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })));
  pin(OFFICE, "Office", "is-office").addTo(all);
  all.fitBounds([...homes.map((h) => h.at), OFFICE], { paddingTopLeft: [70, 60], paddingBottomRight: [45, 30] });
});
