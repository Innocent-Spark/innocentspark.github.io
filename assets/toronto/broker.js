document.addEventListener("DOMContentLoaded", async () => {
  const tileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  const tileOptions = {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap contributors",
  };

  // Load neighbourhood boundaries once
  let boundaries = null;
  try {
    const boundaryResponse = await fetch("/assets/toronto/neighbourhoods.geojson");
    if (boundaryResponse.ok) boundaries = await boundaryResponse.json();
  } catch (err) {
    console.warn("Could not load neighbourhood boundaries:", err);
  }

  // Parse broker listings JSON embedded by Eleventy
  const dataEl = document.getElementById("toronto-listings-data");
  const listingsData = dataEl ? JSON.parse(dataEl.textContent) : null;
  const listingsById = new Map();
  if (listingsData && listingsData.all) {
    listingsData.all.forEach((item) => listingsById.set(item.id, item));
  }
  // Self-serve homes share the photo lightbox
  const selfServeEl = document.getElementById("toronto-self-serve-data");
  if (selfServeEl) JSON.parse(selfServeEl.textContent).homes.forEach((item) => listingsById.set(item.id, item));

  // ==================== TABS ====================
  const tabs = Array.from(document.querySelectorAll(".toronto-tab"));
  const panels = Array.from(document.querySelectorAll(".tab-panel"));
  let fieldNotesInitialized = false;
  let fieldNotesMaps = [];
  let brokerMap = null;

  function activateTab(tabName, updateHash = true) {
    const valid = new Set(["listings", "self-serve", "review", "field-notes"]);
    const target = valid.has(tabName) ? tabName : "listings";
    tabs.forEach((btn) => {
      const active = btn.dataset.tab === target;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== target;
    });

    if (updateHash && window.history && window.history.replaceState) {
      const newHash = `#${target}`;
      if (window.location.hash !== newHash) {
        window.history.replaceState(null, "", newHash);
      }
    }

    if (target === "field-notes") {
      if (!fieldNotesInitialized) {
        initFieldNotes();
        fieldNotesInitialized = true;
      }
      window.setTimeout(() => {
        fieldNotesMaps.forEach((m) => m.invalidateSize());
      }, 60);
    } else if (target === "listings" && brokerMap) {
      window.setTimeout(() => brokerMap.invalidateSize(), 60);
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab, true));
  });

  // ==================== BROKER LISTINGS MAP & INTERACTIONS ====================
  if (listingsData && document.getElementById("broker-listings-map")) {
    brokerMap = L.map("broker-listings-map", {
      scrollWheelZoom: false,
      zoomControl: true,
    }).setView([43.662, -79.405], 12);
    L.tileLayer(tileUrl, tileOptions).addTo(brokerMap);

    // Subtle target neighbourhood polygons
    const targetAreas = new Set([
      "High Park-Swansea",
      "Roncesvalles",
      "North Riverdale",
      "South Riverdale",
    ]);
    if (boundaries) {
      L.geoJSON(boundaries, {
        filter: (f) => targetAreas.has(f.properties && f.properties.name),
        style: {
          color: "#244f3e",
          weight: 1.5,
          opacity: 0.55,
          fillColor: "#d8a65f",
          fillOpacity: 0.14,
        },
        interactive: false,
      }).addTo(brokerMap);
    }

    // TTC Line 2 Bloor-Danforth track & stations
    const lineCoords = listingsData.subwayLine2.map((s) => [s.lat, s.lon]);
    L.polyline(lineCoords, {
      color: "#1f8a4c",
      weight: 4,
      opacity: 0.78,
      interactive: false,
    }).addTo(brokerMap);

    const keyStations = new Set([
      "Jane",
      "Runnymede",
      "High Park",
      "Keele",
      "Dundas West",
      "Bloor–Yonge",
      "Broadview",
      "Chester",
      "Pape",
      "Donlands",
      "Greenwood",
      "Coxwell",
    ]);

    listingsData.subwayLine2.forEach((st) => {
      const marker = L.circleMarker([st.lat, st.lon], {
        radius: keyStations.has(st.name) ? 5 : 3.5,
        color: "#ffffff",
        weight: 2,
        fillColor: "#1f8a4c",
        fillOpacity: 1,
      }).addTo(brokerMap);
      marker.bindTooltip(`${st.name} Stn (Line 2)`, {
        direction: "top",
        offset: [0, -6],
        className: "subway-station-label",
      });
    });

    // Dynamic subway walk connector layer
    let connectorLine = null;
    let connectorStationRing = null;
    const hoverHint = document.getElementById("map-hover-hint");
    const defaultHint =
      "Select or hover any home to trace the walk to its nearest TTC Line 2 station.";

    function clearSubwayConnector() {
      if (connectorLine) {
        brokerMap.removeLayer(connectorLine);
        connectorLine = null;
      }
      if (connectorStationRing) {
        brokerMap.removeLayer(connectorStationRing);
        connectorStationRing = null;
      }
    }

    function showSubwayConnector(home) {
      clearSubwayConnector();
      if (!home || !home.subway) return;
      connectorLine = L.polyline(
        [
          [home.lat, home.lon],
          [home.subway.lat, home.subway.lon],
        ],
        {
          color: "#16392d",
          weight: 2.5,
          dashArray: "6, 6",
          opacity: 0.9,
          interactive: false,
        }
      ).addTo(brokerMap);

      connectorStationRing = L.circleMarker([home.subway.lat, home.subway.lon], {
        radius: 10,
        color: "#1f8a4c",
        weight: 2.5,
        fillColor: "#1f8a4c",
        fillOpacity: 0.18,
        interactive: false,
      }).addTo(brokerMap);

      if (hoverHint) {
        hoverHint.textContent = `#${home.rank} · ${home.address} (${home.priceFormatted} · ${home.verdict}) — ${home.subway.walkLabel} to ${home.subway.station} Stn (~${home.subway.bikeMin} min bike)`;
      }
    }

    // Property markers
    const markersById = new Map();
    const cardsById = new Map();
    document.querySelectorAll(".listing-card").forEach((card) => {
      cardsById.set(card.dataset.listingId, card);
    });

    function buildPopupHtml(home) {
      const thumb = home.coverPhoto
        ? `<img class="broker-popup-img" src="${home.coverPhoto}" alt="${home.address}">`
        : "";
      const statusText =
        home.statusKey === "leased" && home.leasedDate
          ? `Leased · ${home.leasedDate}`
          : home.status;
      return `
        <div class="broker-popup">
          ${thumb}
          <div class="broker-popup-body">
            <div class="broker-popup-meta">
              <span>#${home.rank} · ${home.verdict}</span>
              <span>${statusText}</span>
            </div>
            <h3 class="broker-popup-title">${home.address}</h3>
            <div class="broker-popup-price">${home.priceFormatted} · ${home.beds} bd · ${home.baths} ba</div>
            <div class="broker-popup-subway">🚇 ${home.subway.walkMin} min walk to ${home.subway.station} Stn (~${home.subway.bikeMin} min bike)</div>
            <button type="button" class="broker-popup-btn" data-jump-id="${home.id}">Open photos &amp; details ↓</button>
          </div>
        </div>
      `;
    }

    function setActiveMarker(id) {
      markersById.forEach((m, key) => {
        const el = m.getElement();
        if (!el) return;
        const badge = el.querySelector(".broker-marker");
        if (badge) badge.classList.toggle("is-active", key === id);
      });
    }

    // Subtle visual spread only when two properties sit almost on top of each other (e.g. 64 & 66 West Ave)
    const displayCoords = new Map();
    listingsData.all.forEach((home) => {
      let dLat = home.lat;
      let dLon = home.lon;
      if (home.slug === "64-west-ave") {
        dLat -= 0.00055;
        dLon += 0.00045;
      } else if (home.slug === "66-west-ave") {
        dLat += 0.00055;
        dLon -= 0.00045;
      }
      displayCoords.set(home.id, [dLat, dLon]);
    });

    listingsData.all.forEach((home) => {
      const verdictClass = `is-verdict-${home.verdictKey || "mixed"}`;
      const size =
        home.verdictKey === "top"
          ? 36
          : home.verdictKey === "contender"
          ? 33
          : home.verdictKey === "mixed"
          ? 30
          : 28;
      const icon = L.divIcon({
        className: "broker-marker-wrap",
        html: `<span class="broker-marker ${verdictClass}">${home.rank}</span>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const [mLat, mLon] = displayCoords.get(home.id) || [home.lat, home.lon];
      const marker = L.marker([mLat, mLon], {
        icon,
        zIndexOffset: 1000 - home.rank * 30,
      }).addTo(brokerMap);

      marker.bindPopup(buildPopupHtml(home), {
        maxWidth: 270,
        offset: [0, -10],
      });

      marker.on("mouseover", () => {
        setActiveMarker(home.id);
        showSubwayConnector(home);
      });
      marker.on("click", () => {
        setActiveMarker(home.id);
        showSubwayConnector(home);
      });

      markersById.set(home.id, marker);
    });

    // Handle clicking "Open photos & details" inside a Leaflet popup
    document.addEventListener("click", (event) => {
      const jumpBtn = event.target.closest("[data-jump-id]");
      if (!jumpBtn) return;
      const id = jumpBtn.dataset.jumpId;
      const card = cardsById.get(id);
      if (!card) return;
      if (card.hidden) {
        // Reset filter to all so the card is visible
        applyFilter("all");
      }
      card.open = true;
      card.scrollIntoView({ behavior: "smooth", block: "start" });
      card.classList.add("is-highlighted");
      window.setTimeout(() => card.classList.remove("is-highlighted"), 1800);
    });

    // Fit map bounds helper
    function fitVisibleMarkers(region = "all") {
      const coords = [];
      listingsData.all.forEach((home) => {
        const marker = markersById.get(home.id);
        if (!marker || !brokerMap.hasLayer(marker)) return;
        if (region === "west" && home.areaSide !== "West End") return;
        if (region === "east" && home.areaSide !== "East End") return;
        coords.push([home.lat, home.lon]);
        coords.push([home.subway.lat, home.subway.lon]);
      });
      if (coords.length > 0) {
        brokerMap.fitBounds(L.latLngBounds(coords), {
          padding: [42, 42],
          maxZoom: 15,
        });
      }
    }

    fitVisibleMarkers("all");

    // Region zoom buttons
    const regionButtons = Array.from(document.querySelectorAll(".map-focus-group button"));
    regionButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        regionButtons.forEach((b) => b.classList.toggle("is-selected", b === btn));
        fitVisibleMarkers(btn.dataset.region);
      });
    });

    // Filter buttons synced with map + cards
    const filterButtons = Array.from(document.querySelectorAll(".listing-filters button"));
    const groupSections = Array.from(document.querySelectorAll("[data-group-section]"));

    function matchesFilter(home, filter) {
      if (filter === "all") return true;
      if (filter === "top") return home.verdictKey === "top";
      if (filter === "featured") return home.group === "featured";
      if (filter === "available") return home.statusKey === "available";
      if (filter === "comp") return home.group === "comp";
      if (filter === "near-subway") return home.subway.walkMin <= 15;
      return true;
    }

    function applyFilter(filter) {
      filterButtons.forEach((b) => b.classList.toggle("is-selected", b.dataset.filter === filter));
      clearSubwayConnector();
      if (hoverHint) hoverHint.textContent = defaultHint;

      listingsData.all.forEach((home) => {
        const visible = matchesFilter(home, filter);
        const card = cardsById.get(home.id);
        const marker = markersById.get(home.id);
        if (card) card.hidden = !visible;
        if (marker) {
          if (visible && !brokerMap.hasLayer(marker)) marker.addTo(brokerMap);
          if (!visible && brokerMap.hasLayer(marker)) brokerMap.removeLayer(marker);
        }
      });

      groupSections.forEach((sec) => {
        const anyVisible = Array.from(sec.querySelectorAll(".listing-card")).some((c) => !c.hidden);
        sec.hidden = !anyVisible;
      });

      const activeRegionBtn = document.querySelector(".map-focus-group button.is-selected");
      fitVisibleMarkers(activeRegionBtn ? activeRegionBtn.dataset.region : "all");
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
    });

    // Live sort buttons (My Ranking, Price, Location Score, Subway Walk)
    const sortButtons = Array.from(document.querySelectorAll(".listing-sort button"));
    const stackEl = document.getElementById("ranked-listing-stack");

    function applySort(mode) {
      if (!stackEl) return;
      sortButtons.forEach((b) => b.classList.toggle("is-selected", b.dataset.sort === mode));
      const cards = Array.from(stackEl.querySelectorAll(".listing-card"));
      cards.sort((a, b) => {
        if (mode === "price") return Number(a.dataset.price) - Number(b.dataset.price);
        if (mode === "score") return Number(b.dataset.score) - Number(a.dataset.score);
        if (mode === "subway") return Number(a.dataset.walkMin) - Number(b.dataset.walkMin);
        return Number(a.dataset.rank) - Number(b.dataset.rank);
      });
      cards.forEach((c) => stackEl.appendChild(c));
    }

    sortButtons.forEach((btn) => {
      btn.addEventListener("click", () => applySort(btn.dataset.sort));
    });

    // Hovering a listing card highlights its marker and traces its subway line
    cardsById.forEach((card, id) => {
      const home = listingsById.get(id);
      card.addEventListener("mouseenter", () => {
        setActiveMarker(id);
        showSubwayConnector(home);
      });
      card.addEventListener("toggle", () => {
        if (card.open) {
          setActiveMarker(id);
          showSubwayConnector(home);
        }
      });
    });

    // "Show on map" button inside expanded cards
    document.querySelectorAll(".js-focus-on-map").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.listingId;
        const home = listingsById.get(id);
        const marker = markersById.get(id);
        if (!home || !marker) return;
        document.querySelector(".broker-map-panel").scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        window.setTimeout(() => {
          const bounds = L.latLngBounds([
            [home.lat, home.lon],
            [home.subway.lat, home.subway.lon],
          ]);
          brokerMap.fitBounds(bounds, { padding: [70, 70], maxZoom: 15 });
          setActiveMarker(id);
          showSubwayConnector(home);
          marker.openPopup();
        }, 320);
      });
    });
  }

  // ==================== FIELD NOTES (LAZY INIT) ====================
  function initFieldNotes() {
    if (!boundaries) return;
    const boundaryStyle = {
      color: "#244f3e",
      weight: 2,
      opacity: 0.95,
      fillColor: "#d8a65f",
      fillOpacity: 0.32,
    };

    const overviewEl = document.getElementById("toronto-overview-map");
    if (overviewEl) {
      const overview = L.map(overviewEl, {
        zoomControl: false,
        scrollWheelZoom: false,
      }).setView([43.665, -79.385], 12);
      L.tileLayer(tileUrl, tileOptions).addTo(overview);
      const overviewBoundaries = L.geoJSON(boundaries, { style: boundaryStyle }).addTo(overview);
      overview.fitBounds(overviewBoundaries.getBounds(), { padding: [18, 18] });
      fieldNotesMaps.push(overview);
    }

    document.querySelectorAll(".area-card").forEach((card) => {
      const summary = card.querySelector("summary");
      const wanted = summary.dataset.boundaries.split(",");
      const mapElement = card.querySelector(".mini-map");
      const map = L.map(mapElement, {
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
        tap: false,
      }).setView([Number(summary.dataset.centerLat) || 43.665, Number(summary.dataset.centerLon) || -79.385], Number(summary.dataset.zoom) || 14);
      L.tileLayer(tileUrl, tileOptions).addTo(map);
      const layer = L.geoJSON(boundaries, {
        filter: (feature) => wanted.includes(feature.properties.name),
        style: boundaryStyle,
      }).addTo(map);
      map.fitBounds(layer.getBounds(), { padding: [12, 12] });
      fieldNotesMaps.push(map);

      const seenLocations = new Set();
      card.querySelectorAll("[data-lat][data-lon]").forEach((media) => {
        const latitude = Number(media.dataset.lat);
        const longitude = Number(media.dataset.lon);
        const key = `${latitude.toFixed(4)},${longitude.toFixed(4)}`;
        if (seenLocations.has(key)) return;
        seenLocations.add(key);
        L.circleMarker([latitude, longitude], {
          radius: 3.5,
          color: "#fffaf0",
          weight: 1.5,
          fillColor: "#b66b36",
          fillOpacity: 1,
        }).addTo(map);
      });

      card.addEventListener("toggle", () => {
        window.setTimeout(() => map.invalidateSize(), 50);
        if (!card.open) return;
        card.querySelectorAll("video source[data-src]").forEach((source) => {
          source.src = source.dataset.src;
          delete source.dataset.src;
          source.parentElement.load();
        });
      });
    });
  }

  // ==================== LIGHTBOX (GALLERIES + FIELD NOTES) ====================
  const lightbox = document.getElementById("toronto-lightbox");
  const lightboxImage = lightbox.querySelector("img");
  const lightboxLabel = document.getElementById("toronto-lightbox-label");
  const lightboxCoordinates = document.getElementById("toronto-lightbox-coordinates");
  const lightboxSub = document.getElementById("toronto-lightbox-sub");
  const prevBtn = lightbox.querySelector(".lightbox-prev");
  const nextBtn = lightbox.querySelector(".lightbox-next");

  const lightboxMap = L.map("toronto-lightbox-map", {
    zoomControl: false,
    attributionControl: true,
    dragging: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    tap: false,
  }).setView([43.6532, -79.3832], 14);
  L.tileLayer(tileUrl, tileOptions).addTo(lightboxMap);

  const lightboxMarker = L.circleMarker([43.6532, -79.3832], {
    radius: 9,
    color: "#fffaf0",
    weight: 3,
    fillColor: "#b55d2e",
    fillOpacity: 1,
  }).addTo(lightboxMap);

  let lightboxSubwayMarker = null;
  let lightboxSubwayLine = null;
  let activeGallery = null;
  let activeGalleryIndex = 0;

  function clearLightboxSubway() {
    if (lightboxSubwayMarker) {
      lightboxMap.removeLayer(lightboxSubwayMarker);
      lightboxSubwayMarker = null;
    }
    if (lightboxSubwayLine) {
      lightboxMap.removeLayer(lightboxSubwayLine);
      lightboxSubwayLine = null;
    }
  }

  function renderGallerySlide() {
    if (!activeGallery) return;
    const photos = activeGallery.photos;
    const photo = photos[activeGalleryIndex];
    lightboxImage.src = photo.src;
    lightboxImage.alt = `${activeGallery.address} — photo ${activeGalleryIndex + 1} of ${photos.length}`;
    lightboxLabel.textContent = `#${activeGallery.rank} · Photo ${activeGalleryIndex + 1} of ${photos.length} · ${activeGallery.neighborhood}`;
    lightboxCoordinates.textContent = `${activeGallery.address} · ${activeGallery.priceFormatted} · ${activeGallery.beds} bd · ${activeGallery.baths} ba · ${activeGallery.furnishedLabel}`;
    lightboxSub.textContent = `${activeGallery.subway.walkLabel} to ${activeGallery.subway.station} Stn`;
    prevBtn.hidden = photos.length <= 1;
    nextBtn.hidden = photos.length <= 1;
  }

  function openListingGallery(listingId, startIndex) {
    const home = listingsById.get(listingId);
    if (!home || !home.photos || !home.photos.length) return;
    activeGallery = home;
    activeGalleryIndex = startIndex;
    renderGallerySlide();
    lightbox.showModal();

    clearLightboxSubway();
    lightboxMarker.setLatLng([home.lat, home.lon]);
    lightboxSubwayMarker = L.circleMarker([home.subway.lat, home.subway.lon], {
      radius: 7,
      color: "#ffffff",
      weight: 2.5,
      fillColor: "#1f8a4c",
      fillOpacity: 1,
    }).addTo(lightboxMap);
    lightboxSubwayLine = L.polyline(
      [
        [home.lat, home.lon],
        [home.subway.lat, home.subway.lon],
      ],
      {
        color: "#16392d",
        weight: 2,
        dashArray: "5, 5",
        opacity: 0.85,
      }
    ).addTo(lightboxMap);

    window.setTimeout(() => {
      lightboxMap.invalidateSize();
      const bounds = L.latLngBounds([
        [home.lat, home.lon],
        [home.subway.lat, home.subway.lon],
      ]);
      lightboxMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    }, 60);
  }

  document.querySelectorAll(".listing-photo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openListingGallery(btn.dataset.gallery, Number(btn.dataset.index || 0));
    });
  });

  document.querySelectorAll(".image-card").forEach((button) => {
    button.addEventListener("click", () => {
      activeGallery = null;
      prevBtn.hidden = true;
      nextBtn.hidden = true;
      clearLightboxSubway();

      const latitude = Number(button.dataset.lat);
      const longitude = Number(button.dataset.lon);
      lightboxImage.src = button.dataset.full;
      lightboxImage.alt = button.dataset.alt;
      lightboxLabel.textContent = button.dataset.captionLabel || "Exact capture location";
      lightboxCoordinates.textContent = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      lightboxSub.textContent = "";
      lightbox.showModal();
      lightboxMap.setView([latitude, longitude], 17);
      lightboxMarker.setLatLng([latitude, longitude]);
      window.setTimeout(() => lightboxMap.invalidateSize(), 60);
    });
  });

  prevBtn.addEventListener("click", () => {
    if (!activeGallery) return;
    activeGalleryIndex =
      (activeGalleryIndex - 1 + activeGallery.photos.length) % activeGallery.photos.length;
    renderGallerySlide();
  });

  nextBtn.addEventListener("click", () => {
    if (!activeGallery) return;
    activeGalleryIndex = (activeGalleryIndex + 1) % activeGallery.photos.length;
    renderGallerySlide();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.open || !activeGallery) return;
    if (event.key === "ArrowLeft") prevBtn.click();
    if (event.key === "ArrowRight") nextBtn.click();
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  // Clicking any methodology anchor opens the collapsible methodology details card
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href="#amenity-methodology"]');
    if (!link) return;
    const details = document.getElementById("amenity-methodology");
    if (!details) return;
    details.open = true;
  });

  // Respect initial hash (#self-serve, #review, #field-notes, or #home-<slug>; default is Broker Listings)
  const initialHash = window.location.hash;
  if (initialHash === "#field-notes") {
    activateTab("field-notes", false);
  } else if (initialHash === "#self-serve") {
    activateTab("self-serve", false);
  } else if (initialHash === "#review") {
    activateTab("review", false);
  } else if (initialHash.startsWith("#home-")) {
    activateTab("listings", false);
    const targetCard = document.querySelector(initialHash);
    if (targetCard && targetCard.tagName === "DETAILS") {
      targetCard.open = true;
      window.setTimeout(() => {
        targetCard.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  } else {
    activateTab("listings", false);
  }
});
