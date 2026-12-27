// Guidance for Samantha, from our voice notes of December 20 and 25, 2026.
// Trip times: TTC timetable of December 20, 2026, weekday, arriving 8:30-9:30 at 49 Spadina (median).
// Walks in `day`: straight-line distance x 1.3 at 4.5 km/h, from OpenStreetMap and City of Toronto EarlyON data.
module.exports = {
  updated: "December 27, 2026",
  must: [
    "A real planted garden that is ours alone, at ground level",
    "Easy transit: a subway station within 10 minutes’ walk (15 for a standout home), or a direct downtown streetcar within 5",
    "2 or 3 bedrooms, with room for a baby",
    "Free around March 2027, for a full year",
    "A landlord who is fine with a cat"
  ],
  plus: [
    "Furnished. It matters more to us now than any one neighbourhood",
    "Up to $5,500. At $5,800 furnished, a house we liked already felt expensive",
    "An older house with a finished kitchen, in good repair: cheerful and lived-in",
    "A basement, shed or garage for woodworking",
    "Park, playground, groceries and cafés a short stroller walk away"
  ],
  skip: [
    "Homes where the only way to the subway is a bus",
    "Shared gardens, or yards that are mostly deck or paving",
    "Heavy wood panelling and dated interiors",
    "Glossy, showpiece renovations",
    "Lets that end after a few months"
  ],
  changes: [
    { topic: "Location", was: "West End first, Riverdale in the mix", now: "East and west count equally. Dovercourt, Bloorcourt and the Danforth east of Pape are all welcome. The house matters more than the neighbourhood." },
    { topic: "Transit", was: "10 minutes to Line 2; longer walks only with a streetcar close by", now: "A streetcar within 5 minutes that runs straight downtown is as good as the subway. A bus to the subway is not. Line 1 works for us as well as Line 2." },
    { topic: "Style", was: "Warm floors and original details", now: "Still true, but in good repair. We want the middle: not fancy, not tired." },
    { topic: "Start date", was: "March 2027", now: "March is still the aim. For the right house we could take a short furnished stay first and start as late as June." }
  ],
  groups: [
    {
      title: "Our first choices",
      note: "All five are furnished and listed by one agency, Nesty, with no rent published. We’ve emailed Nesty for the rent, what’s included and the start date, and will pass on what they say. Can you act for us on homes like these, and find similar ones?",
      homes: [
        { id: "self-nesty-delaware-home", why: "Our favourite kind of house: old, warm and furnished, with a lawn and planted borders.", limit: "No rent or start date is published.", ask: ["When is it free?"] },
        { id: "self-nesty-delaware-house", why: "The same feel, with a finished kitchen that opens to a planted garden.", limit: "Two bedrooms, over three floors.", ask: ["Can the garage be used for woodworking?"] },
        { id: "self-nesty-hph2", why: "A big leafy garden, good light, and a room already set up for a child.", limit: "One bathroom, and few cafés close by.", ask: ["Is February 16 firm, or could it start in March?"] },
        { id: "self-nesty-roncesvalles-home", why: "The nicest finish of all, and a garden room full of plants. Far from the subway, but the streetcar makes it one of the quickest trips to the office.", limit: "The rent is probably high, and the garden is mostly deck.", ask: ["Would the owner consider a March start instead of April 1?"] },
        { id: "self-nesty-little-portugal-home", why: "Cheerful, with a planted garden, beside Dufferin Grove Park.", limit: "One bedroom and an office, and it’s listed for two people.", ask: ["Is a baby fine, with the office as the second bedroom?"] }
      ]
    },
    {
      title: "Find us more like these",
      note: "Right house, one thing wrong. Use them as references.",
      homes: [
        { id: "self-marco-16-springdale", why: "A finished kitchen that opens to a real lawn, at the top of our budget.", limit: "Booked until June 1.", ask: ["Would they do a full year from June?"] },
        { id: "self-rif-langford", why: "A front porch, a bright kitchen and a good area for us.", limit: "Over budget at $6,595, and March 1 isn’t confirmed.", ask: ["Does the rent drop for a full year?"] }
      ]
    },
    {
      title: "Close, but not quite",
      note: "We’d look again if the main problem went away.",
      homes: [
        { id: "self-glouc-46", why: "A good furnished family house, 4 minutes from the subway.", limit: "$5,800 plus bills is more than we want to spend.", ask: ["Is there room to negotiate?"] },
        { id: "self-nx6-little-italy", why: "A nice-looking house in a lively area, with a streetcar close by.", limit: "We don’t see workshop space, and the garden is mostly paved.", ask: ["Is there a basement or any storage?"] },
        { id: "self-C14249594", why: "A good area, and the quickest subway trip of these ten.", limit: "The house is only fine for $5,900, with paving instead of a garden.", ask: [] }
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
    why: "Thank you for this one. A furnished old house near the subway, with a real lawn, planted front garden and all the bills covered is just what we asked for.",
    limit: "It’s very fancy. We’d feel more at home in the same kind of old house with simpler, more lived-in rooms. Laundry is also shared.",
    ask: "Is the garden ours alone, how many other homes are in the building, and is a cat all right?",
    photos: ["House and front garden", "Kitchen and dining room", "Back garden with a climbing frame"],
    day: { play: 5, library: 8, early: 8, cafes: 1, office: 43 }
  },
  no: [
    { id: "self-W14269154", why: "The interior feels dated." },
    { id: "self-E14172458", why: "Dated inside, and too far out even with a station nearby." },
    { id: "self-ab-33137950", why: "Not our style, over budget, and the garden is mostly paved." },
    { id: "self-zu-30193450", why: "Too much wood panelling. The location was good." },
    { id: "self-W14162778", why: "It looks dark and tired in the photos, and the subway is 20 minutes away." },
    { id: "self-ab-793642478857250882", why: "Part of someone else’s house with a shared garden, and only until June." }
  ],
  day: {
    "self-nesty-delaware-home": { play: 4, library: 9, early: 7, cafes: 15 },
    "self-nesty-delaware-house": { play: 4, library: 9, early: 7, cafes: 15 },
    "self-nesty-hph2": { play: 3, library: 11, early: 13, cafes: 1 },
    "self-nesty-roncesvalles-home": { play: 6, library: 11, early: 12, cafes: 12, tram: "501 and 504, 3 min" },
    "self-nesty-little-portugal-home": { play: 4, library: 11, early: 6, cafes: 15, tram: "506, 4 min" },
    "self-marco-16-springdale": { play: 5, library: 13, early: 11, cafes: 4 },
    "self-rif-langford": { play: 2, library: 11, early: 9, cafes: 8 },
    "self-glouc-46": { play: 3, library: 17, early: 3, cafes: 1 },
    "self-nx6-little-italy": { play: 5, library: 6, early: 13, cafes: 19, tram: "506, 1 min" },
    "self-C14249594": { play: 3, library: 16, early: 16, cafes: 6 }
  }
};
