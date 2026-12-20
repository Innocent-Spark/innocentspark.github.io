// Location, transit, metric sizing, and amenity scoring intelligence for all 13 Toronto listings.
// Distances verified against OpenStreetMap pedestrian & cycling street networks (4.5 km/h walk, ~15 km/h urban bike).
// TTC transit times model realistic door-to-door walks, average waits/transfers, and scheduled streetcar/Line 2 speeds.

function makeSubscores(transit, commute, culture, parksSchools) {
  return {
    transit: {
      label: "Rapid Transit",
      shortLabel: "Transit",
      points: transit,
      max: 35,
      pct: Math.round((transit / 35) * 100)
    },
    commute: {
      label: "49 Spadina Commute",
      shortLabel: "Commute",
      points: commute,
      max: 20,
      pct: Math.round((commute / 20) * 100)
    },
    culture: {
      label: "Dining, Bars & Culture",
      shortLabel: "Dining & Culture",
      points: culture,
      max: 25,
      pct: Math.round((culture / 25) * 100)
    },
    parksSchools: {
      label: "Parks, Trails & Schools",
      shortLabel: "Parks & Schools",
      points: parksSchools,
      max: 20,
      pct: Math.round((parksSchools / 20) * 100)
    }
  };
}

function getTier(score) {
  if (score >= 75) return { key: "top", label: "Top Fit" };
  if (score >= 68) return { key: "strong", label: "Strong Fit" };
  return { key: "moderate", label: "Streetcar-Led" };
}

function buildEntry(cfg) {
  const subscores = makeSubscores(
    cfg.pts.transit,
    cfg.pts.commute,
    cfg.pts.culture,
    cfg.pts.parksSchools
  );
  const score =
    cfg.pts.transit +
    cfg.pts.commute +
    cfg.pts.culture +
    cfg.pts.parksSchools;
  const tier = getTier(score);

  return {
    id: cfg.id,
    address: cfg.address,
    neighborhood: cfg.neighborhood,
    sqmLabel: cfg.sqmLabel,
    sqftWithSqm: cfg.sqftWithSqm,
    sqftNote: cfg.sqftNote,
    score,
    scoreTier: tier.key,
    scoreTierLabel: tier.label,
    scoreSummary: cfg.scoreSummary,
    subscores,
    nearestStreetcar: cfg.nearestStreetcar,
    amenities: cfg.amenities,
    parksNote: cfg.parksNote,
    hasFloorPlan: cfg.hasFloorPlan,
    floorPlanPhotoIndex: cfg.floorPlanPhotoIndex || null,
    floorPlanNote: cfg.floorPlanNote
  };
}

const rawEntries = [
  // ==================== FEATURED CURRENT LEASES (01–05) ====================
  {
    id: "TREB-W14118464",
    address: "89 Fern Ave",
    neighborhood: "Roncesvalles",
    sqmLabel: "102–139 m²",
    sqftWithSqm: "1,100–1,500 sq ft (102–139 m²)",
    sqftNote: "Above-grade TRREB bracket; excludes partially finished basement and rear sunroom bonus.",
    pts: { transit: 17, commute: 16, culture: 23, parksSchools: 18 },
    scoreSummary: "Best-in-class Roncy dining, Revue Cinema & direct 504 King ride to 49 Spadina; trades off a 24 min walk to Line 2.",
    nearestStreetcar: {
      route: "504 King",
      mode: "streetcar",
      stop: "Roncesvalles Ave & Fern Ave",
      walkMin: 5,
      walkMeters: 381,
      summary: "5 min walk (380 m) to 504 King streetcar at Roncesvalles & Fern",
      subwayLink: "~6 min ride north on 504 King to Dundas West Stn (Line 2 & UP Express); 501 Queen 11 min walk south."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~33 min TTC · ~24 min bike",
        detail: "Direct 504 King streetcar to King & Spadina (0 transfers) + 3 min walk; 7.2 km via Adelaide/Martin Goodman.",
        ttcMin: 33,
        bikeMin: 24
      },
      cinema: {
        label: "Cinema",
        primary: "15 min walk · Revue Cinema",
        detail: "Toronto's beloved 1912 rep cinema on Roncesvalles (6 min via 504); TIFF Lightbox ~34 min via 504 King.",
        mode: "walk",
        timeMin: 15
      },
      theatre: {
        label: "Theatre",
        primary: "~34 min TTC · King West",
        detail: "Direct 504 King streetcar straight to Royal Alexandra & Princess of Wales Theatres (Mirvish).",
        mode: "ttc",
        timeMin: 34
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "5 min walk · Roncesvalles Ave",
        detail: "Steps to Roncy's independent bakeries, Polish delis, espresso bars, and neighbourhood bistros.",
        walkMin: 5
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "5 min Roncy · ~18 min TTC Ossington",
        detail: "Walkable local pubs & wine bars on Roncesvalles; Ossington Strip & West Queen West ~12 min by bike.",
        localWalkMin: 5,
        ossingtonTtcMin: 18
      },
      schools: {
        label: "Public Schools",
        primary: "3 min walk · Fern Ave Jr & Sr PS",
        detail: "250 m down the same block; Garden Ave JPS (9 min) and Howard JPS (16 min) also nearby.",
        walkMin: 3
      }
    },
    parksNote: "7 min walk to Sorauren Ave Park (farmers' market & fieldhouse); 21 min walk / 6 min bike to High Park.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (36 interior/exterior photos only)."
  },

  {
    id: "TREB-E14127240",
    address: "235 Victor Ave",
    neighborhood: "North Riverdale",
    sqmLabel: "139–186 m²",
    sqftWithSqm: "1,500–2,000 sq ft (139–186 m²)",
    sqftNote: "Above-grade TRREB bracket (4 bedrooms upstairs); excludes finished basement level.",
    pts: { transit: 23, commute: 13, culture: 22, parksSchools: 17 },
    scoreSummary: "Top East End scorer: 506 Carlton 2 min away, Crow's Theatre & Pape JPS around the corner, 6 min bike to Pape Stn.",
    nearestStreetcar: {
      route: "506 Carlton",
      mode: "streetcar",
      stop: "Gerrard St E & Carlaw Ave",
      walkMin: 2,
      walkMeters: 161,
      summary: "2 min walk (160 m) to 506 Carlton streetcar at Gerrard & Carlaw",
      subwayLink: "Direct streetcar west to College Stn / U of T; 72 Pape bus (6 min ride) or 6 min bike north to Pape Stn (Line 2)."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~38 min TTC · ~25 min bike",
        detail: "506 Carlton + 510 Spadina or 72 Pape → Line 2 → St Andrew; 7.2 km via Dundas/Richmond bike lanes.",
        ttcMin: 38,
        bikeMin: 25
      },
      cinema: {
        label: "Cinema",
        primary: "~27 min TTC · Fox Theatre",
        detail: "Historic Beaches rep cinema via 506/501 (Cineplex Beaches closed Feb 2026); TIFF Lightbox ~35 min TTC.",
        mode: "ttc",
        timeMin: 27
      },
      theatre: {
        label: "Theatre",
        primary: "6 min walk · Crow's Theatre",
        detail: "Acclaimed contemporary theatre at Carlaw & Dundas (490 m); King West Mirvish theatres ~34 min TTC.",
        mode: "walk",
        timeMin: 6
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "2–4 min walk · Gerrard East",
        detail: "Gerrard & Carlaw/Logan cafés steps away; 13 min walk south to Queen St E (Leslieville), 18 min north to Danforth.",
        walkMin: 3
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "13 min Leslieville · ~41 min TTC Ossington",
        detail: "Walkable East Chinatown, Gerrard East & Queen St E cocktail bars; Ossington ~31 min bike across town.",
        localWalkMin: 13,
        ossingtonTtcMin: 41
      },
      schools: {
        label: "Public Schools",
        primary: "4 min walk · Pape Ave Jr PS",
        detail: "300 m north on Langley Ave; Withrow Ave JPS (12 min) and Morse St JPS (15 min) nearby.",
        walkMin: 4
      }
    },
    parksNote: "12 min walk to Withrow Park (farmers' market & rink), 13 min to Jimmie Simpson, 15 min to Riverdale Park East.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (29 photos only)."
  },

  {
    id: "TREB-E14083866",
    address: "64 West Ave",
    neighborhood: "South Riverdale",
    sqmLabel: "152 m² (139–186 m² bracket)",
    sqftWithSqm: "1,635 sq ft / 152 m² (1,500–2,000 bracket)",
    sqftNote: "Exact 1,635 sq ft (152 m²) above grade confirmed by broker Samantha Lloyd; excludes finished lower rec room.",
    pts: { transit: 15, commute: 15, culture: 21, parksSchools: 15 },
    scoreSummary: "Fastest East End bike/TTC hop to 49 Spadina and walkable to Queen East & Crow's Theatre, but 26 min on foot to subway.",
    nearestStreetcar: {
      route: "506 Carlton",
      mode: "streetcar",
      stop: "Gerrard St E & Logan Ave / De Grassi St",
      walkMin: 5,
      walkMeters: 362,
      summary: "5 min walk (360 m) to 506 Carlton streetcar at Gerrard & Logan",
      subwayLink: "9 min walk south to 501 Queen (Queen & De Grassi); 504 King at Queen & Broadview is 13 min walk."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~36 min TTC · ~23 min bike",
        detail: "Walk to 501 Queen / 504 King westbound to Spadina (6.5 km flat cycle via Richmond/Adelaide lanes).",
        ttcMin: 36,
        bikeMin: 23
      },
      cinema: {
        label: "Cinema",
        primary: "~28 min TTC · Fox Theatre",
        detail: "501 Queen east to the Beaches rep cinema (Cineplex Beaches closed Feb 2026); TIFF Lightbox ~33 min TTC.",
        mode: "ttc",
        timeMin: 28
      },
      theatre: {
        label: "Theatre",
        primary: "8 min walk · Crow's Theatre",
        detail: "570 m east to Crow's Theatre at Carlaw & Dundas; King West Theatre District ~32 min via 504/501.",
        mode: "walk",
        timeMin: 8
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "5–9 min walk · Gerrard & Queen St E",
        detail: "Quick stroll to Riverside / Leslieville brunch spots, bakeries, and Queen East patios.",
        walkMin: 5
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "9 min Riverside/Queen E · ~40 min TTC Ossington",
        detail: "Walkable Riverside & Leslieville cocktail bars and breweries; Ossington Strip ~29 min bike.",
        localWalkMin: 9,
        ossingtonTtcMin: 40
      },
      schools: {
        label: "Public Schools",
        primary: "12 min walk · Pape Ave JPS",
        detail: "Morse St JPS (13 min) and Withrow Ave JPS (16 min) also within easy walking radius.",
        walkMin: 12
      }
    },
    parksNote: "8 min walk to Jimmie Simpson Park (pool & tennis); 16 min walk to Riverdale Park East skyline hill.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (33 photos; broker confirmed 1,635 sq ft / 152 m² above grade)."
  },

  {
    id: "TREB-W14198412",
    address: "35 Runnymede Rd",
    neighborhood: "High Park-Swansea",
    sqmLabel: "139–186 m²",
    sqftWithSqm: "1,500–2,000 sq ft (139–186 m²)",
    sqftNote: "Above-grade TRREB bracket; excludes lowered 8' ceiling finished basement.",
    pts: { transit: 31, commute: 11, culture: 18, parksSchools: 18 },
    scoreSummary: "Highest overall score (78/100): closest active home to Line 2 (8 min walk), steps to Rennie & High Park, Bloor West Village.",
    nearestStreetcar: {
      route: "77 Swansea bus",
      mode: "bus",
      stop: "Runnymede Rd & Deforest Rd",
      walkMin: 1,
      walkMeters: 39,
      summary: "1 min walk (40 m) to 77 Swansea bus right outside — no nearby streetcar",
      subwayLink: "3 min bus ride straight into Runnymede Stn (or 8 min walk); nearest streetcar is 501 Queen at The Queensway (26 min walk)."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~39 min TTC · ~30 min bike",
        detail: "8 min walk → Line 2 to Spadina Stn → 510 Spadina streetcar (or Line 1 to St Andrew); 9.0 km cycle.",
        ttcMin: 39,
        bikeMin: 30
      },
      cinema: {
        label: "Cinema",
        primary: "~21 min TTC · Revue Cinema",
        detail: "3 subway stops on Line 2 to Dundas West Stn + 6 min walk; TIFF Lightbox / Scotiabank ~38 min TTC.",
        mode: "ttc",
        timeMin: 21
      },
      theatre: {
        label: "Theatre",
        primary: "~37 min TTC · King West",
        detail: "Line 2 → St George → Line 1 to St Andrew Stn (2 min walk to Royal Alexandra & Mirvish theatres).",
        mode: "ttc",
        timeMin: 37
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "7 min walk · Bloor West Village",
        detail: "520 m north to Bloor St W bakeries, European delis, coffee roasters, and family restaurants.",
        walkMin: 7
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "7 min Bloor West · ~26 min TTC Ossington",
        detail: "Neighbourhood pubs on Bloor West; quick Line 2 hop to Ossington Strip / Dundas West (~25 min bike).",
        localWalkMin: 7,
        ossingtonTtcMin: 26
      },
      schools: {
        label: "Public Schools",
        primary: "10 min walk · Swansea Jr & Sr PS",
        detail: "Highly regarded K–8 school with indoor pool (760 m); Runnymede Jr & Sr PS is 14 min north.",
        walkMin: 10
      }
    },
    parksNote: "6 min walk to Rennie Park (ice rink & tennis); 11 min walk to High Park & Grenadier Pond trails.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (31 interior/exterior photos; ask Samantha if seller has measurements)."
  },

  {
    id: "TREB-E13837200",
    address: "66 West Ave",
    neighborhood: "South Riverdale",
    sqmLabel: "232–279 m²",
    sqftWithSqm: "2,500–3,000 sq ft (232–279 m²)",
    sqftNote: "Above-grade TRREB bracket (remarks cite ~3,000 sq ft / ~279 m² across 3 storeys); excludes partially finished basement.",
    pts: { transit: 15, commute: 15, culture: 21, parksSchools: 15 },
    scoreSummary: "Next door to 64 West Ave: turnkey size & quick Riverside/Queen E access, trading off a 26 min walk to Chester Stn.",
    nearestStreetcar: {
      route: "506 Carlton",
      mode: "streetcar",
      stop: "Gerrard St E & Logan Ave / De Grassi St",
      walkMin: 5,
      walkMeters: 353,
      summary: "5 min walk (350 m) to 506 Carlton streetcar at Gerrard & Logan",
      subwayLink: "9 min walk south to 501 Queen (Queen & De Grassi); 13 min walk to 504 King at Queen & Broadview."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~36 min TTC · ~23 min bike",
        detail: "501 Queen / 504 King westbound to Spadina, or 6.6 km flat cycle via Dundas/Richmond bike lanes.",
        ttcMin: 36,
        bikeMin: 23
      },
      cinema: {
        label: "Cinema",
        primary: "~28 min TTC · Fox Theatre",
        detail: "501 Queen east to the Beaches rep cinema (Cineplex Beaches closed Feb 2026); TIFF Lightbox ~33 min TTC.",
        mode: "ttc",
        timeMin: 28
      },
      theatre: {
        label: "Theatre",
        primary: "8 min walk · Crow's Theatre",
        detail: "580 m east to Crow's Theatre at Carlaw & Dundas; King West Theatre District ~32 min via 504/501.",
        mode: "walk",
        timeMin: 8
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "5–9 min walk · Gerrard & Queen St E",
        detail: "Walkable to Riverside and Leslieville cafés, wine bars, and independent restaurants.",
        walkMin: 5
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "9 min Riverside/Queen E · ~40 min TTC Ossington",
        detail: "Steps to Queen East's bar & brewery corridor; Ossington Strip ~29 min bike.",
        localWalkMin: 9,
        ossingtonTtcMin: 40
      },
      schools: {
        label: "Public Schools",
        primary: "12 min walk · Pape Ave JPS",
        detail: "Morse St JPS (13 min) and Withrow Ave JPS (16 min) also within easy walking distance.",
        walkMin: 12
      }
    },
    parksNote: "9 min walk to Jimmie Simpson Park; 16 min walk to Riverdale Park East and Lower Don Trail.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (32 photos; remarks state ~3,000 sq ft / 279 m²)."
  },

  // ==================== RECENTLY LEASED COMPS (C1–C8) ====================
  {
    id: "TREB-E13790526",
    address: "15 Myrtle Ave",
    neighborhood: "South Riverdale",
    sqmLabel: "65–102 m²",
    sqftWithSqm: "700–1,100 sq ft (65–102 m²)",
    sqftNote: "Compact 2-bed TRREB bracket above grade; excludes finished walk-out basement.",
    pts: { transit: 24, commute: 11, culture: 20, parksSchools: 15 },
    scoreSummary: "Closest East End comp to Line 2 (18 min walk or 5 min on 83 Jones bus at the corner) plus 506 Carlton 4 min away.",
    nearestStreetcar: {
      route: "506 Carlton",
      mode: "streetcar",
      stop: "Gerrard St E & Jones Ave",
      walkMin: 4,
      walkMeters: 279,
      summary: "4 min walk (280 m) to 506 Carlton streetcar · 1 min to 83 Jones bus",
      subwayLink: "83 Jones bus right on the corner (11 m) runs north to Donlands Stn (Line 2) in ~5 min."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~40 min TTC · ~29 min bike",
        detail: "83 Jones bus → Donlands Stn → Line 2 → Line 1 (or 506 Carlton west); 8.0 km cycle.",
        ttcMin: 40,
        bikeMin: 29
      },
      cinema: {
        label: "Cinema",
        primary: "~23 min TTC · Fox Theatre",
        detail: "506 Carlton / 501 Queen east to Beaches rep cinema; TIFF Lightbox ~38 min TTC.",
        mode: "ttc",
        timeMin: 23
      },
      theatre: {
        label: "Theatre",
        primary: "15 min walk · Crow's Theatre",
        detail: "1.1 km walk (or 8 min via 506 Carlton) to Crow's Theatre; King West Mirvish ~38 min TTC.",
        mode: "walk",
        timeMin: 15
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "4 min walk · Gerrard East / India Bazaar",
        detail: "Gerrard & Jones cafés & bakeries 280 m south; Queen St E (14 min) and The Danforth (18 min).",
        walkMin: 4
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "14 min Queen East · ~43 min TTC Ossington",
        detail: "Walkable to Leslieville bars & craft breweries on Queen St E; Line 2 direct to Ossington Stn.",
        localWalkMin: 14,
        ossingtonTtcMin: 43
      },
      schools: {
        label: "Public Schools",
        primary: "9 min walk · Leslieville Jr PS",
        detail: "670 m east on Leslie St; Pape Ave JPS (11 min) and Bruce PS (18 min) also nearby.",
        walkMin: 9
      }
    },
    parksNote: "13 min walk to Greenwood Park (pool, rink & off-leash area); 19 min walk to Withrow Park.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (37 photos only)."
  },

  {
    id: "TREB-E13774956",
    address: "6 Prust Ave Upper",
    neighborhood: "South Riverdale",
    sqmLabel: "102–139 m²",
    sqftWithSqm: "1,100–1,500 sq ft (102–139 m²)",
    sqftNote: "Upper 2-storey duplex unit only (remarks cite ~1,300 sq ft / ~121 m²); separate basement suite excluded.",
    pts: { transit: 21, commute: 10, culture: 21, parksSchools: 18 },
    scoreSummary: "Directly across from Greenwood Park & 3 min to 506 Carlton on Gerrard, with a slightly longer east-end commute.",
    nearestStreetcar: {
      route: "506 Carlton",
      mode: "streetcar",
      stop: "Gerrard St E & Leslie St",
      walkMin: 3,
      walkMeters: 215,
      summary: "3 min walk (215 m) to 506 Carlton streetcar at Gerrard & Leslie",
      subwayLink: "4 min walk to 31 Greenwood bus (direct north to Greenwood Stn on Line 2 in ~6 min)."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~42 min TTC · ~30 min bike",
        detail: "31 Greenwood → Line 2 → Line 1, or 506 Carlton + 510 Spadina; 8.2 km cycle via Dundas/Richmond.",
        ttcMin: 42,
        bikeMin: 30
      },
      cinema: {
        label: "Cinema",
        primary: "~20 min TTC · Fox Theatre",
        detail: "Quick eastbound hop on 506/501 to the Beaches rep cinema; TIFF Lightbox ~40 min TTC.",
        mode: "ttc",
        timeMin: 20
      },
      theatre: {
        label: "Theatre",
        primary: "18 min walk · Crow's Theatre",
        detail: "1.3 km walk (or 10 min on 506 Carlton) to Crow's Theatre; King West Theatre District ~40 min TTC.",
        mode: "walk",
        timeMin: 18
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "3 min walk · Gerrard India Bazaar",
        detail: "Steps to Gerrard East & Greenwood/Leslie cafés and South Asian eateries; Queen St E 16 min walk.",
        walkMin: 3
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "16 min Queen East · ~45 min TTC Ossington",
        detail: "Walkable to Gerrard East brewpubs & Leslieville's Queen St E bar strip; Ossington via Line 2.",
        localWalkMin: 16,
        ossingtonTtcMin: 45
      },
      schools: {
        label: "Public Schools",
        primary: "8 min walk · Leslieville Jr PS",
        detail: "600 m south on Leslie St; Pape Ave JPS (19 min) and Bruce PS (20 min) nearby.",
        walkMin: 8
      }
    },
    parksNote: "6 min walk (literally across the street) to Greenwood Park's skating trail, pool, and community garden.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (31 photos; remarks note ~1,300 sq ft / 121 m²)."
  },

  {
    id: "TREB-W14131972",
    address: "210 Pearson Ave 2nd Flr",
    neighborhood: "High Park-Swansea",
    sqmLabel: "102–139 m²",
    sqftWithSqm: "1,100–1,500 sq ft (102–139 m²)",
    sqftNote: "2nd-floor character suite within TRREB's 1,100–1,500 sq ft bracket (above grade, no basement).",
    pts: { transit: 19, commute: 18, culture: 24, parksSchools: 16 },
    scoreSummary: "Fastest commute to 49 Spadina (~27 min direct 504 King, 1 min from door) & #1 Dining/Culture score, though 24 min walk to subway.",
    nearestStreetcar: {
      route: "504 King",
      mode: "streetcar",
      stop: "Roncesvalles Ave & Pearson Ave",
      walkMin: 1,
      walkMeters: 89,
      summary: "1 min walk (90 m) to 504 King streetcar at Roncesvalles & Pearson",
      subwayLink: "5 min walk to 501 Queen at Queen & Roncesvalles; ~7 min ride north on 504 King to Dundas West Stn."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~27 min TTC · ~22 min bike",
        detail: "One-seat 504 King streetcar right from the corner to King & Spadina; 6.6 km flat waterfront/King cycle.",
        ttcMin: 27,
        bikeMin: 22
      },
      cinema: {
        label: "Cinema",
        primary: "15 min walk · Revue Cinema",
        detail: "1.15 km up Roncesvalles Ave (or 6 min on 504 King); TIFF Lightbox ~29 min direct via 504 King.",
        mode: "walk",
        timeMin: 15
      },
      theatre: {
        label: "Theatre",
        primary: "~29 min TTC · King West",
        detail: "Direct 504 King streetcar (0 transfers) to Royal Alexandra & Princess of Wales Theatres.",
        mode: "ttc",
        timeMin: 29
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "1 min walk · Roncesvalles Ave",
        detail: "Literally around the corner from Roncy's dining strip, bakeries, cafés, and gourmet grocers.",
        walkMin: 1
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "2 min Roncy · ~17 min TTC Ossington",
        detail: "Roncy & Parkdale bars right nearby; West Queen West & Ossington Strip ~14 min by bike.",
        localWalkMin: 2,
        ossingtonTtcMin: 17
      },
      schools: {
        label: "Public Schools",
        primary: "4 min walk · Garden Ave Jr PS",
        detail: "310 m away; Fern Ave Jr & Sr PS (9 min) and Howard JPS (16 min) also in catchment area.",
        walkMin: 4
      }
    },
    parksNote: "10 min walk to Sunnyside lakefront boardwalk; 16 min to Sorauren Park; 20 min walk / 6 min bike to High Park.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (10 photos only)."
  },

  {
    id: "TREB-W13661398",
    address: "4 Runnymede Rd",
    neighborhood: "High Park-Swansea",
    sqmLabel: "65–102 m²",
    sqftWithSqm: "700–1,100 sq ft (65–102 m²)",
    sqftNote: "Above-grade TRREB bracket for 2-bed detached footprint; excludes finished walk-out basement.",
    pts: { transit: 30, commute: 11, culture: 16, parksSchools: 19 },
    scoreSummary: "Directly opposite Rennie Park (4 min) with 9 min walk to Runnymede Stn and 77 bus at the doorstep; quieter nightlife.",
    nearestStreetcar: {
      route: "77 Swansea bus",
      mode: "bus",
      stop: "Runnymede Rd & Morningside Ave",
      walkMin: 1,
      walkMeters: 37,
      summary: "1 min walk (37 m) to 77 Swansea bus at the corner — no nearby streetcar",
      subwayLink: "3 min ride straight to Runnymede Stn (or 9 min walk); nearest streetcar is 501 Queen at The Queensway (24 min walk)."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~40 min TTC · ~30 min bike",
        detail: "9 min walk → Line 2 to Spadina Stn → 510 Spadina streetcar (or Line 1 to St Andrew); 8.9 km cycle.",
        ttcMin: 40,
        bikeMin: 30
      },
      cinema: {
        label: "Cinema",
        primary: "~22 min TTC · Revue Cinema",
        detail: "3 stops on Line 2 to Dundas West Stn + 6 min walk; TIFF Lightbox / Scotiabank ~39 min TTC.",
        mode: "ttc",
        timeMin: 22
      },
      theatre: {
        label: "Theatre",
        primary: "~38 min TTC · King West",
        detail: "Line 2 → St George → Line 1 to St Andrew Stn for Royal Alexandra & Princess of Wales Theatres.",
        mode: "ttc",
        timeMin: 38
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "9 min walk · Bloor West Village",
        detail: "650 m north up Runnymede Rd to Bloor West bakeries, cafés, patios, and independent shops.",
        walkMin: 9
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "9 min Bloor West · ~28 min TTC Ossington",
        detail: "Relaxed local pubs in Bloor West Village; Ossington Strip ~24 min by bike or Line 2 to Ossington Stn.",
        localWalkMin: 9,
        ossingtonTtcMin: 28
      },
      schools: {
        label: "Public Schools",
        primary: "8 min walk · Swansea Jr & Sr PS",
        detail: "640 m walk along Morningside/Windermere; Runnymede Jr & Sr PS is 16 min north.",
        walkMin: 8
      }
    },
    parksNote: "Directly across from Rennie Park (4 min to trails/rink); 11 min walk to High Park & Grenadier Pond.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (49 interior/exterior photos only)."
  },

  {
    id: "TREB-E14080858",
    address: "79 Badgerow Ave",
    neighborhood: "South Riverdale",
    sqmLabel: "65–102 m²",
    sqftWithSqm: "700–1,100 sq ft (65–102 m²)",
    sqftNote: "Above-grade TRREB bracket for 3-bed rowhouse; excludes finished walk-up basement.",
    pts: { transit: 14, commute: 13, culture: 20, parksSchools: 15 },
    scoreSummary: "Great Leslieville village feel (6 min to Crow's Theatre, 9 min to Queen E), but farthest from subway & 7 min to streetcar.",
    nearestStreetcar: {
      route: "506 Carlton",
      mode: "streetcar",
      stop: "Gerrard St E & Pape Ave",
      walkMin: 7,
      walkMeters: 554,
      summary: "7 min walk (550 m) to 506 Carlton streetcar · 2 min to 72 Pape bus",
      subwayLink: "72 Pape bus 2 min away (140 m) connects to Pape Stn (Line 2) in ~6 min; 501 Queen is 9 min south."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~38 min TTC · ~25 min bike",
        detail: "501 Queen west from Queen & Pape, or 72 Pape → Line 2 → St Andrew; 7.2 km flat bike ride.",
        ttcMin: 38,
        bikeMin: 25
      },
      cinema: {
        label: "Cinema",
        primary: "~26 min TTC · Fox Theatre",
        detail: "501 Queen east to Beaches rep cinema (Cineplex Beaches closed Feb 2026); TIFF Lightbox ~36 min TTC.",
        mode: "ttc",
        timeMin: 26
      },
      theatre: {
        label: "Theatre",
        primary: "6 min walk · Crow's Theatre",
        detail: "Closest listing to Crow's Theatre (415 m at Carlaw & Dundas); King West Mirvish ~36 min TTC.",
        mode: "walk",
        timeMin: 6
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "7–9 min walk · Gerrard & Queen St E",
        detail: "Walkable to Leslieville's Queen St E brunch & coffee strip (640 m) and Gerrard East eateries.",
        walkMin: 7
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "9 min Leslieville · ~42 min TTC Ossington",
        detail: "Steps to Queen East's cocktail bars and East End breweries; Ossington Strip ~31 min bike.",
        localWalkMin: 9,
        ossingtonTtcMin: 42
      },
      schools: {
        label: "Public Schools",
        primary: "10 min walk · Leslieville Jr PS",
        detail: "760 m east; Pape Ave JPS (13 min) and Morse St JPS (13 min) also close by.",
        walkMin: 10
      }
    },
    parksNote: "12 min walk to Jimmie Simpson Park; 14 min walk to Greenwood Park.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (35 photos only)."
  },

  {
    id: "TREB-W14104526",
    address: "82 Ellis Park Rd",
    neighborhood: "High Park-Swansea",
    sqmLabel: "102–139 m²",
    sqftWithSqm: "1,100–1,500 sq ft (102–139 m²)",
    sqftNote: "Above-grade TRREB bungalow footprint; excludes full unfinished separate-entrance basement.",
    pts: { transit: 28, commute: 11, culture: 19, parksSchools: 17 },
    scoreSummary: "Literally overlooks High Park & Grenadier Pond (4 min), 5 min to Bloor West cafés & 10 min walk to Runnymede Stn.",
    nearestStreetcar: {
      route: "Bloor West corridor (71 / 77 / Line 2)",
      mode: "bus",
      stop: "Bloor St W & Ellis Park Rd",
      walkMin: 5,
      walkMeters: 390,
      summary: "5 min walk (390 m) to Bloor St W transit · 10 min to Runnymede Stn (no streetcar)",
      subwayLink: "Walk 10 min west to Runnymede Stn or 13 min east to High Park Stn (Line 2); 77 Swansea bus 9 min walk."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~41 min TTC · ~29 min bike",
        detail: "10 min walk → Line 2 to Spadina Stn → 510 Spadina streetcar; 8.8 km cycle along Bloor/waterfront.",
        ttcMin: 41,
        bikeMin: 29
      },
      cinema: {
        label: "Cinema",
        primary: "~23 min TTC · Revue Cinema",
        detail: "Line 2 to Dundas West Stn + walk (or 11 min bike across High Park); TIFF Lightbox ~40 min TTC.",
        mode: "ttc",
        timeMin: 23
      },
      theatre: {
        label: "Theatre",
        primary: "~39 min TTC · King West",
        detail: "Line 2 → St George → Line 1 to St Andrew Stn for King West Theatre District.",
        mode: "ttc",
        timeMin: 39
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "5–9 min walk · Bloor West Village",
        detail: "390 m north to Bloor St W shops & cafés; main Bloor & Runnymede village strip is 9 min on foot.",
        walkMin: 5
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "9 min Bloor West · ~28 min TTC Ossington",
        detail: "Bloor West pubs nearby; easy 22 min bike or Line 2 ride to Ossington Strip & Dundas West.",
        localWalkMin: 9,
        ossingtonTtcMin: 28
      },
      schools: {
        label: "Public Schools",
        primary: "17 min walk · Swansea & Runnymede PS",
        detail: "Swansea Jr & Sr PS (1.24 km south) and Runnymede Jr & Sr PS (1.25 km north) are equidistant.",
        walkMin: 17
      }
    },
    parksNote: "4 min walk (285 m) directly into High Park & Grenadier Pond trails — best park access of all 13 listings.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (20 photos only)."
  },

  {
    id: "TREB-W13860968",
    address: "15 Willard Gdns",
    neighborhood: "High Park-Swansea",
    sqmLabel: "102–139 m²",
    sqftWithSqm: "1,100–1,500 sq ft (102–139 m²) + 82 m² lower",
    sqftNote: "Floor plan confirms ~1,175 sq ft (109 m²) above grade + ~880 sq ft (82 m²) finished lower level = ~2,055 sq ft (191 m²) total.",
    pts: { transit: 29, commute: 9, culture: 17, parksSchools: 17 },
    scoreSummary: "Quiet ravine cul-de-sac 9 min from Jane Stn with the only included floor plan; slightly longer commute to downtown.",
    nearestStreetcar: {
      route: "77 Swansea bus",
      mode: "bus",
      stop: "Windermere Ave & Morningside Ave",
      walkMin: 3,
      walkMeters: 191,
      summary: "3 min walk (190 m) to 77 Swansea bus at Windermere & Morningside — no streetcar",
      subwayLink: "9 min walk (666 m) north to Jane Stn (Line 2); 77 Swansea bus also links directly to Runnymede Stn."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~42 min TTC · ~32 min bike",
        detail: "9 min walk → Line 2 from Jane Stn → 510 Spadina or Line 1 to St Andrew; 9.4 km cycle.",
        ttcMin: 42,
        bikeMin: 32
      },
      cinema: {
        label: "Cinema",
        primary: "~23 min TTC · Revue Cinema",
        detail: "4 stops on Line 2 from Jane Stn to Dundas West + 6 min walk; TIFF Lightbox ~41 min TTC.",
        mode: "ttc",
        timeMin: 23
      },
      theatre: {
        label: "Theatre",
        primary: "~41 min TTC · King West",
        detail: "Line 2 from Jane Stn → St George → Line 1 to St Andrew Stn (Mirvish Theatre District).",
        mode: "ttc",
        timeMin: 41
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "8 min walk · Bloor West Village",
        detail: "620 m north to Bloor & Jane cafés and bakeries; main Runnymede Village strip 13 min walk.",
        walkMin: 8
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "8 min Bloor West · ~30 min TTC Ossington",
        detail: "Quiet residential cul-de-sac; Bloor West pubs walkable, Ossington Strip ~26 min bike or via Line 2.",
        localWalkMin: 8,
        ossingtonTtcMin: 30
      },
      schools: {
        label: "Public Schools",
        primary: "9 min walk · Swansea Jr & Sr PS",
        detail: "700 m walk via Windermere Ave; Humbercrest PS and Runnymede PS (20 min) also in area.",
        walkMin: 9
      }
    },
    parksNote: "Reverse-ravine backyard; 10 min walk to Rennie Park, 17 min walk to High Park & Humber River trails.",
    hasFloorPlan: true,
    floorPlanPhotoIndex: 26,
    floorPlanNote: "Floor plan included (Photo #26): ~1,175 sq ft (109 m²) main floor (8' ceilings) + ~880 sq ft (82 m²) lower level (7'10\" ceilings)."
  },

  {
    id: "TREB-E14138164",
    address: "55 Marjory Ave",
    neighborhood: "South Riverdale",
    sqmLabel: "102–139 m²",
    sqftWithSqm: "1,100–1,500 sq ft (102–139 m²)",
    sqftNote: "Above-grade TRREB bracket for 2.5-storey semi; excludes separate-entrance finished basement suite.",
    pts: { transit: 19, commute: 12, culture: 23, parksSchools: 15 },
    scoreSummary: "506 Carlton 2 min away, Gerrard & Queen East dining, Crow's Theatre & Leslieville JPS walkable; 24 min walk to subway.",
    nearestStreetcar: {
      route: "506 Carlton",
      mode: "streetcar",
      stop: "Gerrard St E & Pape Ave",
      walkMin: 2,
      walkMeters: 142,
      summary: "2 min walk (140 m) to 506 Carlton streetcar at Gerrard & Pape",
      subwayLink: "3 min walk to 72 Pape bus (direct north to Pape Stn in ~6 min); 501 Queen is 10 min walk south."
    },
    amenities: {
      downtown: {
        label: "Office · 49 Spadina",
        primary: "~39 min TTC · ~27 min bike",
        detail: "72 Pape → Line 2 → St Andrew, or 501 Queen westbound from Jones/Pape; 7.5 km cycle.",
        ttcMin: 39,
        bikeMin: 27
      },
      cinema: {
        label: "Cinema",
        primary: "~22 min TTC · Fox Theatre",
        detail: "506/501 eastbound to the Beaches rep cinema (Cineplex Beaches closed Feb 2026); TIFF Lightbox ~37 min TTC.",
        mode: "ttc",
        timeMin: 22
      },
      theatre: {
        label: "Theatre",
        primary: "9 min walk · Crow's Theatre",
        detail: "660 m west to Crow's Theatre at Carlaw & Dundas; King West Theatre District ~37 min TTC.",
        mode: "walk",
        timeMin: 9
      },
      restaurants: {
        label: "Restaurants & Cafés",
        primary: "2–4 min walk · Gerrard East",
        detail: "Steps to Gerrard & Pape/Jones cafés and bistros; 10 min walk south to Queen St E (Leslieville).",
        walkMin: 2
      },
      barsCool: {
        label: "Bars & Cool Districts",
        primary: "10 min Leslieville · ~43 min TTC Ossington",
        detail: "Easy walk to Queen St E cocktail bars & Gerrard East spots; Ossington Strip ~33 min bike.",
        localWalkMin: 10,
        ossingtonTtcMin: 43
      },
      schools: {
        label: "Public Schools",
        primary: "7 min walk · Leslieville Jr PS",
        detail: "555 m east on Leslie St; Pape Ave JPS (12 min) and Bruce PS (14 min) nearby.",
        walkMin: 7
      }
    },
    parksNote: "12 min walk to Greenwood Park; 16 min walk to Jimmie Simpson Park; 21 min walk to Withrow Park.",
    hasFloorPlan: false,
    floorPlanNote: "No floor plan in MLS package (42 photos only)."
  }
];

const byId = {};
for (const entry of rawEntries) {
  byId[entry.id] = buildEntry(entry);
}

const mlsSqftExplainer =
  "Toronto Regional Real Estate Board (TRREB) MLS listings report interior size in standardized 400–500 sq ft exterior brackets (700–1,100, 1,100–1,500, 1,500–2,000, 2,500–3,000 sq ft) derived from MPAC property tax records rather than exact laser floor-plan measurements. Brackets count above-grade floors only — finished basements and walk-out lower levels are excluded (for example, 15 Willard Gdns is listed in the 1,100–1,500 sq ft bracket for its ~1,175 sq ft / 109 m² main floor, even though its floor plan adds ~880 sq ft / 82 m² below grade for ~191 m² total). Because MLS does not guarantee exact interior square footage, brokers default to these standardized ranges unless a measured floor plan is attached.";

const mlsSqftBrackets = [
  {
    sqft: "700–1,100 sq ft",
    sqm: "65–102 m²",
    typical: "Compact 2-bed or narrow 3-bed semi/rowhouse (above grade)"
  },
  {
    sqft: "1,100–1,500 sq ft",
    sqm: "102–139 m²",
    typical: "Classic 2-storey Toronto semi/detached or raised bungalow main floor"
  },
  {
    sqft: "1,500–2,000 sq ft",
    sqm: "139–186 m²",
    typical: "Larger 3–4 bed 2- or 2.5-storey family house (above grade)"
  },
  {
    sqft: "2,500–3,000 sq ft",
    sqm: "232–279 m²",
    typical: "Full 3-storey century detached home (above grade)"
  }
];

const methodology = {
  title: "Location & Transit Score (0–100) + TRREB Square-Footage Guide",
  summary:
    "Every listing is scored deterministically out of 100 across four weighted pillars reflecting your Toronto brief — prioritizing walkable Line 2 subway & streetcar access, practical commutes to 49 Spadina Ave, neighbourhood dining/culture, and parks & schools.",
  totalPoints: 100,
  categories: [
    {
      key: "transit",
      label: "Rapid Transit",
      maxPoints: 35,
      weightPct: 35,
      description:
        "Weighted heavily toward Line 2 subway walkability (up to 25 pts: full marks at ≤ 8 min walk, tapering to 7 pts at 26+ min) plus immediate TTC streetcar or frequent feeder-bus access (up to 10 pts: 10 pts for a direct streetcar within 3 min, 5–6 pts for feeder bus only)."
    },
    {
      key: "commute",
      label: "49 Spadina Commute",
      maxPoints: 20,
      weightPct: 20,
      description:
        "Door-to-door TTC travel time to 49 Spadina Ave (up to 12 pts, favouring direct one-seat streetcar rides and sub-35 min trips) plus urban cycling time at ~15 km/h along city bike routes (up to 8 pts)."
    },
    {
      key: "culture",
      label: "Dining, Bars & Culture",
      maxPoints: 25,
      weightPct: 25,
      description:
        "Walk time to the nearest high-street café & restaurant strip (9 pts), local bar scene plus TTC reach to Ossington / West Queen West (6 pts), cinema access (5 pts — Revue Cinema, Fox Theatre, TIFF Lightbox), and live theatre (5 pts — Crow's Theatre & King West Mirvish)."
    },
    {
      key: "parksSchools",
      label: "Parks, Trails & Schools",
      maxPoints: 20,
      weightPct: 20,
      description:
        "Walking access to major green spaces & trails — High Park, Rennie Park, Sorauren, Withrow, Riverdale & Greenwood Parks (12 pts) — plus walk time to well-regarded public elementary schools (8 pts)."
    }
  ],
  tiers: [
    {
      key: "top",
      label: "Top Fit",
      range: "75–100",
      description: "Strongest all-round match — either true walkable Line 2 subway + parks (Swansea) or top-tier transit + dining/culture (Roncesvalles / North Riverdale)."
    },
    {
      key: "strong",
      label: "Strong Fit",
      range: "68–74",
      description: "Very livable pocket with one clear trade-off (e.g., 20–24 min walk to subway offset by a streetcar steps away, or a slightly longer west-end commute)."
    },
    {
      key: "moderate",
      label: "Streetcar-Led",
      range: "60–67",
      description: "Vibrant Leslieville/South Riverdale streets with fast bike commutes and great bars/theatre, but relies on streetcars/buses rather than walking to Line 2."
    }
  ],
  dataNote:
    "Walking and cycling distances were computed along the real OpenStreetMap street and footpath network (4.5 km/h walking speed, ~15 km/h urban cycling). TTC door-to-door estimates include walk to stop, average wait/transfer buffer, and scheduled TTC speeds. Note: Cineplex Cinemas Beaches permanently closed in Feb 2026, so East End cinema times reference Fox Theatre (Queen St E) and TIFF Lightbox."
};

module.exports = {
  methodology,
  mlsSqftExplainer,
  mlsSqftBrackets,
  byId
};
