// TurboMap layer registry. Add a layer by adding an entry here.
//
// kind:
//   "tile"  raster XYZ tiles ({z}/{x}/{y}, or {z}/{y}/{x} for ArcGIS)
//   "wms"   Vodafone coverage WMS (freqs, recolor = SVG filter id in index.html, legend = colours after recolour)
//   "data"  GeoJSON from layers/<source||id>.js, written by tools/fetch_osm.py
//   "rfs"   live NSW RFS major incidents feed (js/live.js)
//   "closures" NPWS alerts: live via tools/serve.py /api/closures, else layers/closures.js snapshot (tools/npws.py)
//   "parks" NPWS estate boundaries, layers/parks.js (tools/npws.py --parks); red tint = whole park closed
//   "grid"  MGA2020 zone 56 grid lines (js/tools.js)
// group: "base" = base map dropdown; any other name = a collapsible sidebar group with a master checkbox.
// filter (data): keep features whose properties._kind is this string or in this array,
//                or an object like {"_fee": ["paid"]} to match other properties (null = property missing).
// glyph: icon name from TM.GLYPHS in js/core.js. kinds: per-_kind colour/glyph/label overrides.
// tides: popups offer "Tides & sun" (paddling spots); everything else offers "Sun times".
// list: shown in the search box's default list.
window.TURBO_REGISTRY = {
  center: [-33.607, 151.228],   // opens on the Refuge falls trip
  zoom: 14,
  bbox: [[-33.75, 150.85], [-33.28, 151.42]],   // area the OSM data covers
  openGroups: ["Refuge falls trip"],
  groupNotes: { "Refuge falls trip": "Mon: launch 06:30 (high 06:21, ebb carries you out); latest ~09:00, NE sea breeze 10–11. Store kayak above 1.84 m. Tue: leave Refuge ~06:00 on the flood (high 07:16); off the water by 10:00. Sunrise 05:41, sunset 20:04. Zoom past 18 for camp detail. Save offline from the same place you'll open it (Chrome tab or Home Screen icon: they keep separate copies)." },
  groupActions: { "Refuge falls trip": [
    { label: "Show the trip", run: "zoomTrip", bounds: [[-33.619, 151.203], [-33.598, 151.253]] },
    { label: "Print pack (PDF)", run: "openUrl", url: "prints/refuge_falls_A4.pdf" },
    { label: "Phone coverage on/off", run: "toggleCov" },
    { label: "Save this trip for offline", run: "saveTrip", corridor: "rf_route",
      areas: [{ bounds: [[-33.619, 151.203], [-33.598, 151.253]], z: [11, 16] }, { bounds: [[-33.6087, 151.2463], [-33.6012, 151.2521]], z: [17, 20] }] },
  ] },
  layers: [
    // ---------- base maps ----------
    { id: "nsw_imagery", group: "base", name: "NSW satellite (sharpest)", kind: "tile", on: true,
      url: "https://maps.six.nsw.gov.au/arcgis/rest/services/public/NSW_Imagery/MapServer/tile/{z}/{y}/{x}",
      maxNativeZoom: 20, offline: true, attribution: "© Spatial Services NSW" },
    { id: "esri_imagery", group: "base", name: "Esri satellite", kind: "tile",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      maxNativeZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" },
    { id: "nsw_topo", group: "base", name: "NSW topo", kind: "tile",
      url: "https://maps.six.nsw.gov.au/arcgis/rest/services/public/NSW_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      maxNativeZoom: 16, offline: true, attribution: "© Spatial Services NSW" },
    { id: "opentopo", group: "base", name: "OpenTopoMap (contours)", kind: "tile",
      url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", maxNativeZoom: 17,
      attribution: "© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA)" },
    { id: "osm", group: "base", name: "OpenStreetMap", kind: "tile",
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", maxNativeZoom: 19,
      attribution: "© OpenStreetMap contributors" },

    // ---------- this trip: Refuge Bay falls, Mon 21 - Tue 22 Dec (tools/trips/make_refuge_overlay.py) ----------
    { id: "rf_route", group: "Refuge falls trip", name: "Paddle route (6.0 km each way)", kind: "data", source: "refugetrip", filter: { _kind: ["route"] }, line: true, on: true, tides: true,
      lineColor: "#ff8fab", lineWeight: 5 },
    { id: "rf_km", group: "Refuge falls trip", name: "Kilometre marks (outbound)", kind: "data", source: "refugetrip", filter: { _kind: ["km"] }, on: true,
      label: "_n", noCluster: true, tides: true, color: "#ff8fab" },
    { id: "rf_points", group: "Refuge falls trip", name: "Launch, landing, falls lip and camp", kind: "data", source: "refugetrip", filter: { _kind: ["camp", "lip", "landing", "launch"] }, on: true,
      list: true, tides: true, noCluster: true, color: "#4a3624", glyph: "tent", shape: "sq",
      kinds: { camp: { label: "Camp", color: "#4f5f38", glyph: "tent" }, lip: { label: "Falls lip", color: "#3f8fa3", glyph: "falls" },
               landing: { label: "Landing", color: "#1f6a6a", glyph: "kayak" }, launch: { label: "Launch", color: "#a5552a", glyph: "jetty" } } },
    { id: "rf_detail", group: "Refuge falls trip", name: "Scramble line, flat spots and rock pools", kind: "data", source: "refugetrip", filter: { _kind: [null] }, line: true, on: true,
      lineColor: "#ffe14d",
      legend: [["#ffe14d", "Camp spot"], ["#b9f27c", "Other flat spots"], ["#ffffff", "Scramble line (dashed)"], ["#8fd3ff", "Rock-pool terrace"], ["#5aa7d6", "Creek"]] },
    { id: "rf_lidar", group: "Refuge falls trip", name: "LiDAR slope + 1 m contours (camp area)", kind: "image", on: true, opacity: 0.85,
      url: "layers/img/refuge_lidar.png", bounds: [[-33.608645, 151.246379], [-33.601247, 151.252006]],
      legend: [["#2ea043", "Flat (<10°)"], ["#d6c940", "10–20°"], ["#e88c28", "20–35°"], ["#c8281e", "35–45°"], ["#46140f", "Cliff (>45°)"]],
      attribution: "LiDAR © Spatial Services NSW" },

    // ---------- water ----------
    { id: "waterfalls", group: "Water", name: "Waterfalls", kind: "data", on: true, list: true,
      color: "#3f8fa3", glyph: "falls" },
    { id: "swimming", group: "Water", name: "Swimming spots and beaches", kind: "data", list: true, tides: true,
      color: "#2f7d74", glyph: "swim" },
    { id: "water", group: "Water", name: "Water sources (purify)", kind: "data",
      color: "#4a78a8", glyph: "drop",
      kinds: {
        tap:       { color: "#4a78a8", glyph: "tap",   label: "Tap or bubbler" },
        spring:    { color: "#3d6f8f", glyph: "drop",  label: "Spring" },
        tank:      { color: "#5f7f9a", glyph: "tank",  label: "Water tank" },
        waterfall: { color: "#3f8fa3", glyph: "falls", label: "Waterfall" },
      } },
    { id: "streams", group: "Water", name: "Fresh creeks (non-tidal)", kind: "data", line: true,
      lineColor: "#5aa7d6" },

    // ---------- trails ----------
    { id: "trails", group: "Trails", name: "Walking tracks", kind: "data", on: true, line: true },
    { id: "waymarked", group: "Trails", name: "Named hiking routes (Waymarked Trails)", kind: "tile",
      url: "https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png", opacity: 0.85, overlay: true, maxNativeZoom: 18,
      attribution: "Routes © waymarkedtrails.org" },

    // ---------- places ----------
    // Launch spots are cut from layers/launches.js by properties._kind (built by fetch_osm.py).
    { id: "launch_ramp", group: "Places", name: "Boat ramps", kind: "data", on: true, list: true, tides: true,
      source: "launches", filter: "ramp", color: "#a5552a", glyph: "ramp", shape: "sq" },
    { id: "launch_putin", group: "Places", name: "Canoe and kayak put-ins", kind: "data", on: true, list: true, tides: true,
      source: "launches", filter: "putin", color: "#1f6a6a", glyph: "kayak", shape: "sq" },
    { id: "launch_wharf", group: "Places", name: "Public wharves and jetties", kind: "data", on: true, list: true, tides: true,
      source: "launches", filter: "wharf", color: "#5b4632", glyph: "jetty", shape: "sq" },
    { id: "launch_pontoon", group: "Places", name: "Pontoons (low freeboard)", kind: "data", on: true, list: true, tides: true,
      source: "launches", filter: "pontoon", color: "#56703c", glyph: "pontoon", shape: "sq" },
    { id: "ferry", group: "Places", name: "Ferry wharves (not launch spots)", kind: "data", tides: true,
      source: "launches", filter: "ferry", color: "#5d6470", glyph: "ferry", shape: "sq" },
    { id: "viewpoints", group: "Places", name: "Lookouts", kind: "data", list: true,
      color: "#c08a1e", glyph: "binoc" },
    { id: "camp_free", group: "Places", name: "Campsites: free", kind: "data", list: true,
      source: "campsites", filter: { _fee: ["free", "unknown", null] }, color: "#4f5f38", glyph: "tent", shape: "sq" },
    { id: "camp_paid", group: "Places", name: "Campsites: paid", kind: "data", list: true,
      source: "campsites", filter: { _fee: ["paid"] }, color: "#8a4f1c", glyph: "tent", shape: "sq" },

    // ---------- trip planning (LiDAR analysis: tools/trips/, data/trips/) ----------
    { id: "trip1", group: "Trip planning", name: "Trip 1 route", kind: "data", source: "trips", filter: { _trip: [1] }, line: true, on: true, lineColor: "#e85d04", lineWeight: 4 },
    { id: "trip2", group: "Trip planning", name: "Trip 2 route", kind: "data", source: "trips", filter: { _trip: [2] }, line: true, on: true, lineColor: "#9d4edd", lineWeight: 4 },
    { id: "trip3", group: "Trip planning", name: "Trip 3 route", kind: "data", source: "trips", filter: { _trip: [3] }, line: true, on: true, lineColor: "#0096c7", lineWeight: 4 },
    { id: "tripstops", group: "Trip planning", name: "Trip camps, falls and launches", kind: "data", source: "tripstops", on: true, list: true, tides: true,
      color: "#4a3624", glyph: "tent", shape: "sq",
      kinds: { camp: { label: "Trip camp", color: "#4f5f38", glyph: "tent" }, fall: { label: "Trip waterfall", color: "#3f8fa3", glyph: "falls" },
               launch: { label: "Trip launch", color: "#a5552a", glyph: "ramp" } } },
    // one-night options: camp away from walking tracks, some coverage, short paddle (tools/trips/one_night.py)
    { id: "trip4", group: "Trip planning", name: "One night A: Eleanor Beach (from Brooklyn)", kind: "data", source: "onenight", filter: { _trip: [4] }, line: true, on: true, lineColor: "#d62828", lineWeight: 4 },
    { id: "trip5", group: "Trip planning", name: "One night B: Mooney Mooney Creek", kind: "data", source: "onenight", filter: { _trip: [5] }, line: true, on: false, lineColor: "#2a9d8f", lineWeight: 4 },
    { id: "trip6", group: "Trip planning", name: "One night C: Towlers Bay (from Church Point)", kind: "data", source: "onenight", filter: { _trip: [6] }, line: true, on: false, lineColor: "#e9c46a", lineWeight: 4 },
    { id: "onenightstops", group: "Trip planning", name: "One-night camps and launches", kind: "data", source: "onenightstops", on: true, list: true, tides: true,
      color: "#4a3624", glyph: "tent", shape: "sq",
      kinds: { camp: { label: "One-night camp", color: "#4f5f38", glyph: "tent" }, fall: { label: "Trip waterfall", color: "#3f8fa3", glyph: "falls" },
               launch: { label: "Trip launch", color: "#a5552a", glyph: "ramp" } } },
    { id: "trip7", group: "Trip planning", name: "Refuge Bay falls: camp on top (2 nights, from Brooklyn)", kind: "data", source: "refuge", filter: { _trip: [7] }, line: true, on: false, lineColor: "#f15bb5", lineWeight: 4 },
    { id: "trip8", group: "Trip planning", name: "Refuge Bay falls: camp on top (1 night, Cottage Point return)", kind: "data", source: "refuge", filter: { _trip: [8] }, line: true, on: false, lineColor: "#ff8fab", lineWeight: 4 },
    { id: "refugestops", group: "Trip planning", name: "Refuge Bay trip camps and falls (older pick)", kind: "data", source: "refugestops", on: false, list: true, tides: true,
      color: "#4a3624", glyph: "tent", shape: "sq",
      kinds: { camp: { label: "Trip camp", color: "#4f5f38", glyph: "tent" }, fall: { label: "Trip waterfall", color: "#3f8fa3", glyph: "falls" },
               launch: { label: "Trip launch", color: "#a5552a", glyph: "ramp" } } },
    { id: "campspots", group: "Trip planning", name: "Possible camp spots (LiDAR)", kind: "data", list: true, tides: true, color: "#6b7f2a", glyph: "tent",
      kinds: { big: { label: "Flat spot (200 m² +)", color: "#4f5f38", glyph: "tent" }, small: { label: "Flat spot (tent-sized)", color: "#8a9a52", glyph: "tent" } } },
    { id: "falls_detected", group: "Trip planning", name: "Possible waterfalls (LiDAR)", kind: "data", list: true, color: "#5aa7d6", glyph: "falls" },

    // ---------- mobile coverage (live WMS from Vodafone's public coverage checker) ----------
    { id: "voda4g", group: "Mobile coverage", name: "Vodafone 4G", kind: "wms", opacity: 0.6, overlay: true,
      recolor: "cov4g", legend: [["#f5d327", "Good"], ["#f08a1c", "Moderate"], ["#d8342a", "Basic"]],
      url: "https://maps.vodafone.com.au/wms/cache",
      freqs: "L2600,L2100,L1800,L900,L850,L700", attribution: "Coverage © Vodafone (TPG Telecom)" },
    { id: "voda5g", group: "Mobile coverage", name: "Vodafone 5G", kind: "wms", opacity: 0.6, overlay: true,
      recolor: "cov5g", legend: [["#8a3fbf", "Good"], ["#2f7fd8", "Moderate"], ["#3fb35a", "Basic"]],
      url: "https://maps.vodafone.com.au/wms/cache",
      freqs: "N3600,N2100,N1800,N900,N700,X3600,X2100,X1800,X900,X700",
      attribution: "Coverage © Vodafone (TPG Telecom)" },

    // ---------- live ----------
    { id: "rfs", group: "Live", name: "Bushfires and incidents (RFS)", kind: "rfs", on: true,
      url: "https://www.rfs.nsw.gov.au/feeds/majorIncidents.json", color: "#a8322a" },
    { id: "closures", group: "Live", name: "Park closures and alerts (NPWS)", kind: "closures", on: true, color: "#a8322a", shape: "sq" },
    { id: "parks", group: "Live", name: "Park boundaries", kind: "parks", color: "#c5e08f" },

    // ---------- reference overlays ----------
    { id: "slope", group: "Reference", name: "Slope (find flat camp spots)", kind: "tile", overlay: true, offline: true,
      url: "layers/tiles/slope/{z}/{x}/{y}.png", opacity: 0.75, minNativeZoom: 11, maxNativeZoom: 16,
      bounds: [[-33.72, 150.95], [-33.40, 151.36]], attribution: "Slope from NSW LiDAR © Spatial Services NSW",
      legend: [["#2ea043", "Flat (≤8°)"], ["#d6c940", "Gentle"], ["#e88c28", "Rough"], ["#c8281e", "Steep (>30°)"], ["#46140f", "Cliff (>45°)"]] },
    { id: "hillshade", group: "Reference", name: "Hillshade (terrain relief)", kind: "tile",
      url: "https://services.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}",
      opacity: 0.35, overlay: true, maxNativeZoom: 16, attribution: "Hillshade © Esri" },
    { id: "labels", group: "Reference", name: "Place names and boundaries", kind: "tile",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      overlay: true, on: true, maxNativeZoom: 19, attribution: "Labels © Esri" },
    { id: "transport", group: "Reference", name: "Roads and road names", kind: "tile",
      url: "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
      overlay: true, opacity: 0.7, attribution: "Roads © Esri" },
    { id: "mga", group: "Reference", name: "Grid (MGA zone 56)", kind: "grid" },
  ],
};
