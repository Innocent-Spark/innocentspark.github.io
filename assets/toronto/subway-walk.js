// Shaded walking areas and TTC lines, shared by the full map and the homes map. Data: /assets/toronto/subway-walk.json
window.subwayWalk = function (map, data) {
  const COLORS = { 1: "#d9a900", 2: "#1f8a4c", 4: "#a0208c", 5: "#df6c24", 6: "#6f7378" };
  const BANDS = [["15", "#8fb8e8"], ["10", "#4a8ad4"], ["5", "#1b55a5"]];
  const on = new Set(Object.keys(data.stops));
  // One see-through pane, so overlapping stations don't get darker.
  const pane = map.createPane("walk");
  pane.style.zIndex = 350; pane.style.opacity = 0.5; pane.style.pointerEvents = "none";
  const canvas = L.canvas({ pane: "walk", padding: 0.3 });
  const shade = L.layerGroup().addTo(map), track = L.layerGroup().addTo(map);
  function draw() {
    shade.clearLayers(); track.clearLayers();
    BANDS.forEach(([m, color]) => on.forEach((l) => L.polygon(data.area[l][m], { renderer: canvas, stroke: false, fillColor: color, fillOpacity: 1, interactive: false }).addTo(shade)));
    on.forEach((l) => {
      L.polyline(data.stops[l].map((s) => [s.lat, s.lon]), { color: COLORS[l], weight: 4, interactive: false }).addTo(track);
      data.stops[l].forEach((s) => L.circleMarker([s.lat, s.lon], { radius: 4, color: "#fff", weight: 1.5, fillColor: COLORS[l], fillOpacity: 1 }).addTo(track).bindTooltip(`${s.name}, Line ${l}`));
    });
  }
  draw();
  return { colors: COLORS, bands: BANDS, toggle(l) { if (on.has(l)) on.delete(l); else on.add(l); draw(); return on.has(l); }, bounds: () => L.latLngBounds(Object.values(data.stops).flat().map((s) => [s.lat, s.lon])) };
};
