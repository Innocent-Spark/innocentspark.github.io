// Guidance for Samantha, updated after the December 20 and 25 house reviews.
// Trip times: TTC timetable of December 20, 2026, weekday, arriving 8:30-9:30 at 49 Spadina (median).
// Walks in `day`: straight-line distance x 1.3 at 4.5 km/h, from OpenStreetMap and City of Toronto EarlyON data.
module.exports = {
  updated: "December 27, 2026",
  intro: "Please send us both furnished and unfurnished homes. We’d love a quiet street where we can walk to the park, shops and subway.",
  must: [
    "A family neighbourhood with a park or playground and everyday shops within a short walk",
    "A subway station within a 15-minute walk",
    "Two or three bedrooms",
    "Free around March 2027 for a full year",
    "A landlord who welcomes a polite, quiet house cat"
  ],
  plus: [
    "Furnished is strongly preferred",
    "A usable basement or workshop. A garage or shed with room for a workbench would work too.",
    "A real planted garden of our own at ground level. A deck or paved yard is fine too.",
    "A library, an EarlyON centre and cafés within walking distance"
  ],
  skip: [
    "Homes where we’d need a bus to get to the subway",
    "Shared gardens",
    "Heavy wood panelling and dated interiors"
  ],
  groups: [
    {
      title: "Homes we like for their character",
      note: "These examples give you a feel for the interiors and gardens we like.",
      homes: [
        { id: "self-nesty-delaware-home", why: "The living room feels warm and lived-in. We love the lawn with planted borders." },
        { id: "self-nesty-delaware-house", why: "We like the way the kitchen opens onto the garden, with its path through the hydrangeas." },
        { id: "self-nesty-hph2", why: "We like the light in the living room and the big, leafy back garden." },
        { id: "self-nesty-little-portugal-home", why: "The house feels cheerful, with flowers around the patio and Dufferin Grove Park next door." }
      ]
    },
    {
      title: "Find us more like these",
      note: "We’d love to see homes with these features that work for March.",
      homes: [
        { id: "self-marco-16-springdale", why: "The kitchen opens straight onto the lawn. Greenwood station is a short walk away.", limit: "This one is booked until June." },
        { id: "self-rif-langford", why: "We like the deep front porch, the bright kitchen and the neighbourhood.", limit: "We’d prefer a smaller version of this house. The March start is still unconfirmed." }
      ]
    },
    {
      title: "Close, but not quite",
      note: "A few details we’d want to check before looking again.",
      homes: [
        { id: "self-glouc-46", why: "A furnished house with a private lawn, close to the subway.", limit: "The owner keeps the studio at the back. How often would they use it?" },
        { id: "self-nx6-little-italy", why: "We like the house and the lively neighbourhood, with a streetcar just around the corner.", limit: "Is there a basement or somewhere else for a workbench?" },
        { id: "self-C14249594", why: "We like the area and the quick subway trip.", limit: "It’s an upper unit on a busy street. How much traffic can you hear inside?" }
      ]
    }
  ],
  // Samantha's own suggestion from her December 22 email. Not ranked with our list.
  reference: {
    address: "178 High Park Ave, main floor",
    neighborhood: "High Park North",
    price: "$5,800/mo",
    lat: 43.65954,
    lon: -79.4683,
    url: "https://app.realmmlp.ca/YMZo1RjJg",
    facts: "3 bed plus office · 1 bath · Furnished, all bills and internet included · Listed from Jan 1, 2027",
    trip: "About 10 min walk to High Park · Office about 43 min",
    why: "We liked the garden and the short walk to High Park station.",
    limit: "We’ll pass on this one. It felt a bit too grand and had more rooms than we need.",
    photos: ["House and front garden", "Kitchen and dining room", "Back garden with a climbing frame"],
    day: { play: 5, library: 8, early: 8, cafes: 1, office: 43 }
  },
  no: [
    { id: "self-nesty-roncesvalles-home", why: "The walk to Dundas West station is about 35 minutes. That’s too far for us, even with a direct streetcar nearby." },
    { id: "self-W14269154", why: "The interior feels dated." },
    { id: "self-E14172458", why: "Dated inside, and too far out even with a station nearby." },
    { id: "self-ab-33137950", why: "The interior wasn’t our style." },
    { id: "self-zu-30193450", why: "Too much wood panelling. The location was good." },
    { id: "self-W14162778", why: "It looks dark and tired in the photos, and the subway is 20 minutes away." },
    { id: "self-ab-793642478857250882", why: "Part of someone else’s house with a shared garden, and only until June." }
  ],
  day: {
    "self-nesty-delaware-home": { play: 4, library: 9, early: 7, cafes: 15 },
    "self-nesty-delaware-house": { play: 4, library: 9, early: 7, cafes: 15 },
    "self-nesty-hph2": { play: 3, library: 11, early: 13, cafes: 1 },
    "self-nesty-little-portugal-home": { play: 4, library: 11, early: 6, cafes: 15, tram: "506, 4 min" },
    "self-marco-16-springdale": { play: 5, library: 13, early: 11, cafes: 4 },
    "self-rif-langford": { play: 2, library: 11, early: 9, cafes: 8 },
    "self-glouc-46": { play: 3, library: 17, early: 3, cafes: 1 },
    "self-nx6-little-italy": { play: 5, library: 6, early: 13, cafes: 19, tram: "506, 1 min" },
    "self-C14249594": { play: 3, library: 16, early: 16, cafes: 6 }
  }
};
