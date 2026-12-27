// Guidance for Samantha, updated after the December 20 and 25 house reviews.
// Trip times: TTC timetable of December 20, 2026, weekday, arriving 8:30-9:30 at 49 Spadina (median).
// Walks in `day`: straight-line distance x 1.3 at 4.5 km/h, from OpenStreetMap and City of Toronto EarlyON data.
module.exports = {
  updated: "December 27, 2026",
  intro: "Please send us both furnished and unfurnished homes. A quiet street where we can walk to the park, shops and subway with a stroller matters more to us than the furniture.",
  must: [
    "A family neighbourhood with a park or playground and everyday shops within a short stroller walk",
    "A real planted garden that is ours alone, at ground level",
    "A subway station within 10 minutes’ walk, or up to 15 for a standout home",
    "2 or 3 bedrooms, with room for a baby",
    "Free around March 2027, for a full year",
    "A landlord who is fine with a cat"
  ],
  plus: [
    "A usable basement or a separate workshop. A garage or shed with room for a workbench could work too.",
    "Up to $5,500. At $5,800 furnished, a house we liked already felt expensive",
    "An older house with a finished kitchen, in good repair: cheerful and lived-in",
    "A library, an EarlyON drop-in for parents and babies, and cafés we can walk to"
  ],
  skip: [
    "Homes where the only way to the subway is a bus",
    "Shared gardens, or yards that are mostly deck or paving",
    "Heavy wood panelling and dated interiors",
    "Glossy, showpiece homes",
    "More rooms than we need: three bedrooms is plenty",
    "Lets that end after a few months"
  ],
  changes: [
    { topic: "Location", was: "West End first, Riverdale in the mix", now: "We’re open to east and west. Think of the quieter streets near High Park, Swansea, Bloor West Village, northern Roncesvalles or Withrow Park and the Danforth. What could we walk to with the baby on an ordinary weekday?" },
    { topic: "Furniture", was: "Furnished strongly preferred", now: "Please include unfurnished homes in the search from the start. Let us know what furniture and utilities the rent covers." },
    { topic: "Workspace", was: "Basement, shed or garage as a bonus", now: "Please flag homes with a usable basement or workshop. A photo or floor plan would help us see the space. Can you check which areas the lease includes and whether woodworking is allowed?" },
    { topic: "Transit", was: "10 minutes to Line 2; longer walks only with a streetcar close by", now: "Line 1 works as well as Line 2. A direct streetcar is a plus, but we still want a short walk to the subway." },
    { topic: "Style", was: "Warm floors and original details", now: "Still true, but in good repair. We want the middle: not fancy, not tired." },
    { topic: "Start date", was: "March 2027", now: "March is still the aim. For the right house we could take a short furnished stay first and start as late as June." }
  ],
  groups: [
    {
      title: "Homes we like for their character",
      note: "These examples show the interiors and gardens we like. We’ve already asked Nesty about rent and dates. Please look for similar homes on MLS too, with or without furniture.",
      homes: [
        { id: "self-nesty-delaware-home", why: "Our favourite kind of house: old, warm and furnished, with a lawn and planted borders.", limit: "No rent or start date is published.", ask: ["When is it free?"] },
        { id: "self-nesty-delaware-house", why: "The same feel, with a finished kitchen that opens to a planted garden.", limit: "Two bedrooms, over three floors.", ask: ["Can the garage be used for woodworking?"] },
        { id: "self-nesty-hph2", why: "A big leafy garden, good light, and a room already set up for a child.", limit: "One bathroom, and few cafés close by.", ask: ["Is February 16 firm, or could it start in March?"] },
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
        { id: "self-C14249594", why: "A good area and a quick subway trip.", limit: "The house is only fine for $5,900, with paving instead of a garden.", ask: [] }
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
    why: "Thank you for this one. Furnished, bills covered, a real lawn and near the subway: all of that is right.",
    limit: "Not for us. It felt too fancy, with more rooms than we need. The same kind of old house, smaller and simpler, would be ideal.",
    photos: ["House and front garden", "Kitchen and dining room", "Back garden with a climbing frame"],
    day: { play: 5, library: 8, early: 8, cafes: 1, office: 43 }
  },
  no: [
    { id: "self-nesty-roncesvalles-home", why: "The walk to Dundas West station is about 35 minutes. That’s too far for us, even with a direct streetcar nearby." },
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
    "self-nesty-little-portugal-home": { play: 4, library: 11, early: 6, cafes: 15, tram: "506, 4 min" },
    "self-marco-16-springdale": { play: 5, library: 13, early: 11, cafes: 4 },
    "self-rif-langford": { play: 2, library: 11, early: 9, cafes: 8 },
    "self-glouc-46": { play: 3, library: 17, early: 3, cafes: 1 },
    "self-nx6-little-italy": { play: 5, library: 6, early: 13, cafes: 19, tram: "506, 1 min" },
    "self-C14249594": { play: 3, library: 16, early: 16, cafes: 6 }
  }
};
