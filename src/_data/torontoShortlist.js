// The live shortlist at /toronto/shortlist/. Add a home by adding an entry to `homes`.
// Public repo: street names only, never house numbers. `at` is a point further along the street, not the house.
// Rents and notes: agency email, December 30, 2026. Cleaning is every two weeks, so 26 visits a year.
const pics = (slug, labels) => labels.map((label, i) => ({ src: `/assets/toronto/shortlist/${slug}/${String(i + 1).padStart(2, "0")}.webp`, label }));
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");

const homes = [
  {
    slug: "high-park-home", name: "High Park Home", street: "Quebec Ave", area: "High Park and the Junction", at: [43.66215, -79.47047], heading: 165,
    url: "https://www.nesty.ca/high-park-home", asked: 7500, rent: 6000, clean: 210, beds: "3 bedrooms", baths: "1 bath", free: "From February 16",
    subway: "12 min to High Park", tram: "None close by", office: "About 45 min",
    garden: "Private and large", workshop: "In the basement",
    like: "The only one within 15 minutes of the subway, and the only one with a big garden. There’s a playhouse under the trees, a child’s bedroom, a sunny back room with the laundry, and free parking.",
    catch: "One bathroom, upstairs. The garden is shady and mostly bare ground.",
    note: "Nesty says 20 minutes to the subway. From the address we measure 12, so walk it to be sure.",
    photos: pics("high-park-home", ["Living room", "Garden with a playhouse", "Dining room", "Kitchen", "Back room and laundry", "Living room from the window", "Dining room and bay window", "Kitchen table", "Kitchen looking back", "Child’s bedroom", "Main bedroom", "Main bedroom", "Main bedroom", "Second bedroom", "Bathroom", "Bathroom", "Entrance", "Upstairs hall"])
  },
  {
    slug: "trinity-bellwoods-home", name: "Trinity Bellwoods Home", street: "Bellwoods Ave", area: "Trinity Bellwoods", at: [43.65225, -79.41357], heading: 165,
    url: "https://www.nesty.ca/trinity-bellwoods-home", asked: 7000, rent: 6250, clean: 210, beds: "3 bedrooms, plus one in the basement", baths: "2 baths", free: "Listed as available",
    subway: "20 min to Christie", tram: "2 min, Dundas St", office: "About 25 min",
    garden: "Yard, mostly paved", workshop: "Ask about the garage",
    like: "The most space: a wall of books in the dining room, a long white kitchen, a breakfast room, and a basement bedroom with its own bathroom for visitors. Trinity Bellwoods Park is about 4 minutes away.",
    catch: "The dearest of the three, and a 20-minute walk to the subway. The yard is mostly paving.",
    note: "",
    photos: pics("trinity-bellwoods-home", ["Dining room", "Living room", "Kitchen", "Yard", "Breakfast room", "Living room and dining room", "Living room", "Dining room", "Dining room", "Dining room", "Kitchen cupboards", "Kitchen", "Entrance and stairs", "Front door", "Main bedroom", "Main bedroom", "Second bedroom", "Third bedroom", "Office", "Bathroom", "Upstairs hall", "Basement bedroom", "Basement", "Basement bathroom", "Laundry"])
  },
  {
    slug: "queen-west-house", name: "Queen West House", street: "Gladstone Ave", area: "Queen West", at: [43.64505, -79.42789], heading: 165,
    url: "https://www.nesty.ca/queen-west-house", asked: 6500, rent: 6000, clean: 180, beds: "2 bedrooms", baths: "1 bath", free: "Listed as available",
    subway: "25 min to Dufferin", tram: "3 min, Queen St", office: "About 25 min",
    garden: "Shared and paved", workshop: "In the garage",
    like: "The lowest total, with room for a shop table in the garage. An open ground floor with a gas fireplace and a bright kitchen, just up from Queen Street.",
    catch: "The back garden is shared, which we said we’d skip. The stairs are open, with gaps between the steps, so they’d need work for a baby.",
    note: "The listing photos look to be from 2019, so ask for new ones.",
    photos: pics("queen-west-house", ["Living room", "Kitchen", "Shared yard and garage", "Dining table", "Main bedroom", "Living room and open stairs", "Fireplace", "Dining table and stairs", "Kitchen looking forward", "Living room from the stairs", "Main bedroom", "Second bedroom", "Bathroom", "Upstairs landing", "Top of the stairs", "Laundry"])
  }
].map((h) => {
  const cleaning = h.clean * 26 / 12;
  return { ...h, askedText: money(h.asked), rentText: money(h.rent), cleanText: money(h.clean), cleaningText: money(cleaning), totalText: money(h.rent + cleaning), yearText: money(h.rent * 12 + h.clean * 26) };
});

module.exports = {
  updated: "January 1, 2027",
  homes,
  ask: [
    "Is our cat welcome in all three?",
    "Which bills are included in the rent?",
    "Can each one start in March and run for a full year?",
    "Could the cleaning be monthly, or optional?",
    "Is the garage at Trinity Bellwoods Home ours, with room for a workbench?",
    "Who shares the garden at Queen West House?",
    "What happened with the two Delaware homes?"
  ]
};
