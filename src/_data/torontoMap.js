// The shortlist in the brief, plus Samantha's homes. Facts come from the other data files.
const { homes } = require("./torontoSelfServe.js");
const { all } = require("./torontoListings.js");
const { groups, reference } = require("./torontoBrief.js");

// Samantha's November listings that were still available when checked. Office minutes: same method as officeMin.
const november = [
  { address: "89 Fern Ave", n: "A", office: 36, note: "Our favourite of her November list. Unfurnished." },
  { address: "35 Runnymede Rd", n: "B", office: 43, note: "Close to the subway, but over budget and the yard is mostly concrete." },
  { address: "66 West Ave", n: "C", office: 35, note: "Beautiful and furnished, but well over budget." }
];

const ours = groups.flatMap((g) => g.homes).map((b) => {
  const h = homes.find((x) => x.id === b.id);
  return { n: String(h.num), kind: "ours", name: h.address, price: h.priceFormatted, office: h.officeMin, note: b.limit || b.why || b.title + ".", url: h.listingUrl, photo: h.photos[0].src, lat: h.lat, lon: h.lon, approx: Boolean(h.approx) };
});
const hers = november.map((s) => {
  const h = all.find((x) => x.address === s.address);
  return { n: s.n, kind: "hers", name: h.address, price: h.priceFormatted, office: s.office, note: s.note, url: h.sharingUrl, photo: h.coverPhoto, lat: h.lat, lon: h.lon, approx: false };
});
hers.push({ n: "S", kind: "no", name: reference.address, price: reference.price, office: reference.day.office, note: "Too fancy, and more rooms than we need.", url: reference.url, photo: "/assets/toronto/self-serve/178-high-park-ave/01.webp", lat: reference.lat, lon: reference.lon, approx: false });

// The maps page uses journey estimates from its own timetable and needs no photos.
const pins = [...ours, ...hers].map(({n, kind, name, price, url, lat, lon, approx}) =>
  ({n, kind, name, price, url, lat, lon, approx}));
module.exports = { ours, hers, pins };
