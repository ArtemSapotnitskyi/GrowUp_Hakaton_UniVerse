import type { CampusBuilding } from "../types";

/**
 * Generates a self-contained HTML document hosting a 3D MapLibre GL JS
 * campus map with clean architectural 3D extrusions, sleek WebGL pins,
 * zero z-fighting, and bidirectional React Native WebView messaging.
 */
export function buildMapHtml(
  buildings: CampusBuilding[],
  center: [number, number],
): string {
  const leanBuildings = buildings.map((b) => ({
    id: b.id,
    shortName: b.shortName,
    facultyColor: b.facultyColor,
    center: b.center,
    height: b.height,
    polygon: b.polygon,
    showMarker: b.showMarker,
  }));

  const safeBuildingsJson = JSON.stringify(leanBuildings).replace(
    /<\/script/gi,
    "<\\/script",
  );
  const safeCenterJson = JSON.stringify(center);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
  />
  <title>Campus 3D Map</title>
  <link
    rel="stylesheet"
    href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css"
  />
  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
  <style>
    /* CHANGED: виправлено універсальний селектор (*) */
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }
    html,
    body,
    #map {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #f4f2ee;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .maplibregl-ctrl-attrib {
      display: none !important;
    }
    /* ADDED: стилі фолбеку при помилці завантаження MapLibre з CDN */
    .map-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
      color: #334155;
      gap: 8px;
    }
    .map-fallback-title {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
    }
    .map-fallback-text {
      font-size: 13px;
      color: #64748b;
      max-width: 260px;
      line-height: 1.4;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    (function () {
      var BUILDINGS = ${safeBuildingsJson};
      var INITIAL_CENTER = ${safeCenterJson};
      var INITIAL_ZOOM = 16.1;
      var INITIAL_PITCH = 56;
      var INITIAL_BEARING = -22;

      var selectedBuildingId = null;
      var currentVisibleIds = null;
      var is3DMode = true;
      var buildingById = {};
      var hiddenBaseBuildingIds = {};
      var checkedOutsideBuildingIds = {};
      var baseFilterDirty = false;
      var baseFilterTimer = null;

      BUILDINGS.forEach(function (b) {
        buildingById[b.id] = b;
      });

      var campusMinX = Infinity;
      var campusMinY = Infinity;
      var campusMaxX = -Infinity;
      var campusMaxY = -Infinity;

      var buildingBBoxes = BUILDINGS.map(function (b) {
        var ring = b.polygon || [];
        var minX = Infinity;
        var minY = Infinity;
        var maxX = -Infinity;
        var maxY = -Infinity;
        for (var i = 0; i < ring.length; i++) {
          var x = ring[i][0];
          var y = ring[i][1];
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        if (minX < campusMinX) campusMinX = minX;
        if (maxX > campusMaxX) campusMaxX = maxX;
        if (minY < campusMinY) campusMinY = minY;
        if (maxY > campusMaxY) campusMaxY = maxY;
        return [minX, minY, maxX, maxY];
      });

      function postEvent(evt) {
        var payload = JSON.stringify(evt);
        if (
          window.ReactNativeWebView &&
          typeof window.ReactNativeWebView.postMessage === "function"
        ) {
          window.ReactNativeWebView.postMessage(payload);
        } else if (window.parent && window.parent !== window) {
          window.parent.postMessage(payload, "*");
        }
      }

      if (typeof window.maplibregl === "undefined") {
        var mapEl = document.getElementById("map");
        if (mapEl) {
          mapEl.innerHTML =
            '<div class="map-fallback">' +
            '<div class="map-fallback-title">Map unavailable</div>' +
            '<div class="map-fallback-text">Could not load the 3D map engine. Check your internet connection and reopen the tab.</div>' +
            "</div>";
        }
        window.handleMapCommand = function () {};
        postEvent({ type: "MAP_READY" });
        return;
      }

      function cleanRing(ring) {
        if (!ring || ring.length < 4) return ring;
        var out = [ring[0]];
        for (var i = 1; i < ring.length - 1; i++) {
          var prev = out[out.length - 1];
          var dx = ring[i][0] - prev[0];
          var dy = ring[i][1] - prev[1];
          if (dx * dx + dy * dy > 1e-11) {
            out.push(ring[i]);
          }
        }
        out.push(out[0]);
        return out.length >= 4 ? out : ring;
      }

      function pointInPolygon(pt, ring) {
        var x = pt[0];
        var y = pt[1];
        var inside = false;
        for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          var xi = ring[i][0], yi = ring[i][1];
          var xj = ring[j][0], yj = ring[j][1];
          var intersect =
            yi > y !== yj > y &&
            x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-12) + xi;
          if (intersect) inside = !inside;
        }
        return inside;
      }

      function getFeatureCenter(geom) {
        if (!geom || !geom.coordinates) return null;
        var ring =
          geom.type === "Polygon"
            ? geom.coordinates[0]
            : geom.type === "MultiPolygon"
            ? geom.coordinates[0] && geom.coordinates[0][0]
            : null;
        if (!ring || !ring.length) return null;
        var sx = 0;
        var sy = 0;
        for (var i = 0; i < ring.length; i++) {
          sx += ring[i][0];
          sy += ring[i][1];
        }
        return [sx / ring.length, sy / ring.length];
      }

      function buildGeoJson() {
        return {
          type: "FeatureCollection",
          features: BUILDINGS.map(function (b) {
            return {
              type: "Feature",
              properties: {
                id: b.id,
                shortName: b.shortName,
                facultyColor: b.facultyColor,
                height: (b.height || 18) + 2
              },
              geometry: {
                type: "Polygon",
                coordinates: [cleanRing(b.polygon)]
              }
            };
          })
        };
      }

      function getBuildingColorExpression(visibleIds) {
        if (!Array.isArray(visibleIds)) {
          return ["get", "facultyColor"];
        }
        return [
          "case",
          ["in", ["get", "id"], ["literal", visibleIds]],
          ["get", "facultyColor"],
          "#CFCBC3"
        ];
      }

      function buildLabelsGeoJson() {
        return {
          type: "FeatureCollection",
          features: BUILDINGS.filter(function (b) {
            return b.showMarker !== false;
          }).map(function (b) {
            return {
              type: "Feature",
              id: b.id,
              properties: {
                id: b.id,
                shortName: b.shortName,
                facultyColor: b.facultyColor
              },
              geometry: {
                type: "Point",
                coordinates: b.center
              }
            };
          })
        };
      }

      // Sleek minimal circular WebGL dot-pins (no laggy DOM markers, no ugly triangle flags)
      function registerPinImages() {
        var seenColors = {};
        BUILDINGS.forEach(function (b) {
          var color = b.facultyColor;
          if (!color || seenColors[color]) return;
          seenColors[color] = true;

          var imageId = "pin-" + color;
          if (map.hasImage(imageId)) return;

          var size = 36;
          var canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          var ctx = canvas.getContext("2d");
          if (!ctx) return;

          var cx = size / 2;
          var cy = size / 2;

          // Subtle drop shadow
          ctx.beginPath();
          ctx.arc(cx, cy + 1.5, 11, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
          ctx.fill();

          // Crisp white outer ring
          ctx.beginPath();
          ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();

          // Colored core dot
          ctx.beginPath();
          ctx.arc(cx, cy, 7.2, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();

          var imageData = ctx.getImageData(0, 0, size, size);
          map.addImage(imageId, imageData, { pixelRatio: 3 });
        });
      }

      var map = new maplibregl.Map({
        container: "map",
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: INITIAL_CENTER,
        zoom: INITIAL_ZOOM,
        pitch: INITIAL_PITCH,
        bearing: INITIAL_BEARING,
        antialias: true,
        maxPitch: 70,
        minZoom: 14.2,
        maxZoom: 19.5
      });

      function syncBaseBuildingMask() {
        if (!map.getLayer("building-3d")) return;
        try {
          var feats = map.querySourceFeatures("openmaptiles", {
            sourceLayer: "building"
          });
          var added = false;
          for (var i = 0; i < feats.length; i++) {
            var f = feats[i];
            if (f.id === undefined || f.id === null) continue;
            if (hiddenBaseBuildingIds[f.id] || checkedOutsideBuildingIds[f.id]) continue;

            var pt = getFeatureCenter(f.geometry);
            if (!pt) continue;

            if (
              pt[0] < campusMinX ||
              pt[0] > campusMaxX ||
              pt[1] < campusMinY ||
              pt[1] > campusMaxY
            ) {
              checkedOutsideBuildingIds[f.id] = true;
              continue;
            }

            for (var j = 0; j < BUILDINGS.length; j++) {
              var bb = buildingBBoxes[j];
              if (
                pt[0] < bb[0] ||
                pt[0] > bb[2] ||
                pt[1] < bb[1] ||
                pt[1] > bb[3]
              ) {
                continue;
              }
              if (pointInPolygon(pt, BUILDINGS[j].polygon)) {
                hiddenBaseBuildingIds[f.id] = true;
                added = true;
                break;
              }
            }
          }

          if (added) {
            var ids = Object.keys(hiddenBaseBuildingIds).map(function (k) {
              var num = Number(k);
              return isNaN(num) ? k : num;
            });
            map.setFilter("building-3d", [
              "all",
              ["!", ["has", "hide_3d"]],
              ["!", ["in", ["id"], ["literal", ids]]]
            ]);
          }
        } catch (e) {}
      }

      function scheduleBaseMaskSync() {
        if (baseFilterDirty) return;
        baseFilterDirty = true;
        if (baseFilterTimer) clearTimeout(baseFilterTimer);
        baseFilterTimer = setTimeout(function () {
          baseFilterDirty = false;
          syncBaseBuildingMask();
        }, 120);
      }

      function setSelectedBuilding(nextId) {
        selectedBuildingId = nextId || null;
        if (!map.getLayer("campus-buildings-3d")) return;
        try {
          if (selectedBuildingId) {
            map.setPaintProperty("campus-buildings-3d", "fill-extrusion-height", [
              "case",
              ["==", ["get", "id"], selectedBuildingId],
              ["+", ["get", "height"], 4],
              ["get", "height"]
            ]);
          } else {
            map.setPaintProperty("campus-buildings-3d", "fill-extrusion-height", [
              "get",
              "height"
            ]);
          }
        } catch (e) {}
      }

      function flyToBuilding(buildingId) {
        var b = buildingById[buildingId];
        if (!b) return;
        setSelectedBuilding(buildingId);
        map.stop();
        map.flyTo({
          center: b.center,
          zoom: 17.3,
          pitch: is3DMode ? 60 : 0,
          bearing: is3DMode ? map.getBearing() : 0,
          duration: 850,
          essential: true
        });
      }

      function applyTouchPitchMode() {
        try {
          if (is3DMode) {
            map.touchPitch.enable();
          } else {
            map.touchPitch.disable();
          }
        } catch (e) {}
      }

      // CHANGED: замість src.setData(buildGeoJson(...)) оновлюємо лише paint-вираз кольору на GPU
      function applyFilter(visibleIds) {
        currentVisibleIds = Array.isArray(visibleIds) ? visibleIds : null;
        var colorExpr = getBuildingColorExpression(currentVisibleIds);

        if (map.getLayer("campus-buildings-base")) {
          map.setPaintProperty("campus-buildings-base", "fill-color", colorExpr);
        }

        if (map.getLayer("campus-buildings-3d")) {
          map.setPaintProperty(
            "campus-buildings-3d",
            "fill-extrusion-color",
            colorExpr
          );
        }

        if (map.getLayer("campus-labels")) {
          if (currentVisibleIds) {
            map.setFilter("campus-labels", [
              "in",
              ["get", "id"],
              ["literal", currentVisibleIds]
            ]);
          } else {
            map.setFilter("campus-labels", null);
          }
        }
      }

      function selectFromMap(buildingId) {
        flyToBuilding(buildingId);
        postEvent({ type: "BUILDING_SELECTED", buildingId: buildingId });
      }

      function addCityAndCampusLayers() {
        var style = map.getStyle();
        var layers = (style && style.layers) || [];
        var sources = (style && style.sources) || {};

        // Find first symbol layer so 3D extrusions sit cleanly beneath all street/stop/campus labels
        var firstSymbolLayerId;
        for (var i = 0; i < layers.length; i++) {
          if (layers[i].type === "symbol") {
            firstSymbolLayerId = layers[i].id;
            break;
          }
        }

        // Restyle surrounding city 3D buildings in warm neutral architectural clay tone and keep them visible from zoom 13
        var hasCity3D = false;
        for (var j = 0; j < layers.length; j++) {
          var lyr = layers[j];
          if (lyr.type === "fill-extrusion") {
            hasCity3D = true;
            try {
              map.setPaintProperty(lyr.id, "fill-extrusion-color", "#E6E3DC");
              map.setPaintProperty(lyr.id, "fill-extrusion-opacity", 0.85);
              map.setLayerZoomRange(lyr.id, 13, 24);
            } catch (e) {}
          }
        }

        if (!hasCity3D && sources.openmaptiles) {
          map.addLayer(
            {
              id: "building-3d",
              type: "fill-extrusion",
              source: "openmaptiles",
              "source-layer": "building",
              minzoom: 13,
              paint: {
                "fill-extrusion-color": "#E6E3DC",
                "fill-extrusion-height": [
                  "coalesce",
                  ["get", "render_height"],
                  12
                ],
                "fill-extrusion-base": [
                  "coalesce",
                  ["get", "render_min_height"],
                  0
                ],
                "fill-extrusion-opacity": 0.85
              }
            },
            firstSymbolLayerId
          );
        }

        // CHANGED: ініціалізуємо статичний GeoJSON і вираз кольору для поточного фільтра
        var initialColorExpr = getBuildingColorExpression(currentVisibleIds);

        map.addSource("campus-buildings", {
          type: "geojson",
          data: buildGeoJson(),
          tolerance: 0
        });

        // Solid 2D footprint base beneath 3D extrusions so buildings never look hollow at far zoom
        map.addLayer(
          {
            id: "campus-buildings-base",
            type: "fill",
            source: "campus-buildings",
            paint: {
              // CHANGED: використовуємо вираз кольору замість ["get", "displayColor"]
              "fill-color": initialColorExpr,
              "fill-opacity": 1
            }
          },
          firstSymbolLayerId
        );

        // Colored 3D campus extrusions inserted BEFORE firstSymbolLayerId so map labels stay readable on top
        map.addLayer(
          {
            id: "campus-buildings-3d",
            type: "fill-extrusion",
            source: "campus-buildings",
            paint: {
              // CHANGED: використовуємо вираз кольору замість ["get", "displayColor"]
              "fill-extrusion-color": initialColorExpr,
              "fill-extrusion-height": ["get", "height"],
              "fill-extrusion-base": 0,
              "fill-extrusion-opacity": 1,
              "fill-extrusion-vertical-gradient": true
            }
          },
          firstSymbolLayerId
        );

        registerPinImages();

        map.addSource("campus-labels-source", {
          type: "geojson",
          data: buildLabelsGeoJson()
        });

        map.addLayer({
          id: "campus-labels",
          type: "symbol",
          source: "campus-labels-source",
          layout: {
            "icon-image": ["concat", "pin-", ["get", "facultyColor"]],
            "icon-anchor": "center",
            "icon-allow-overlap": true,
            "text-field": ["get", "shortName"],
            "text-font": ["Noto Sans Bold"],
            "text-size": 11,
            "text-anchor": "top",
            "text-offset": [0, 0.65],
            "text-allow-overlap": true
          },
          paint: {
            "text-color": "#1E293B",
            "text-halo-color": "rgba(255, 255, 255, 0.96)",
            "text-halo-width": 2.0
          }
        });

        // ADDED: якщо фільтр прийшов до завершення load, одразу застосовуємо його і до пінів
        if (currentVisibleIds) {
          map.setFilter("campus-labels", [
            "in",
            ["get", "id"],
            ["literal", currentVisibleIds]
          ]);
        }
      }

      map.on("load", function () {
        try {
          if (typeof map.setSky === "function") {
            map.setSky({
              "sky-color": "#D4E6FA",
              "sky-horizon-blend": 0.45,
              "horizon-color": "#F5F7FA",
              "horizon-fog-blend": 0.12,
              "fog-color": "#F4F2EE",
              "fog-ground-blend": 0
            });
          }
        } catch (e) {}

        addCityAndCampusLayers();
        syncBaseBuildingMask();

        map.on("sourcedata", function (e) {
          if (e.sourceId === "openmaptiles" && e.isSourceLoaded) {
            scheduleBaseMaskSync();
          }
        });
        map.on("idle", syncBaseBuildingMask);

        function handleLayerClick(e) {
          if (!e.features || !e.features.length) return;
          var clickedId = e.features[0].properties.id;
          if (clickedId) {
            selectFromMap(clickedId);
          }
        }

        map.on("click", "campus-buildings-3d", handleLayerClick);
        map.on("click", "campus-labels", handleLayerClick);

        map.on("mouseenter", "campus-buildings-3d", function () {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "campus-buildings-3d", function () {
          map.getCanvas().style.cursor = "";
        });
        map.on("mouseenter", "campus-labels", function () {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "campus-labels", function () {
          map.getCanvas().style.cursor = "";
        });

        map.on("pitchend", function (e) {
          if (!e || !e.originalEvent) return;
          var pitched = map.getPitch() > 8;
          if (pitched !== is3DMode) {
            is3DMode = pitched;
            // CHANGED: прибрано applyTouchPitchMode(), щоб ручний нахил у 2D не блокував повернення в 3D жестом
            postEvent({ type: "MODE_CHANGED", is3D: is3DMode });
          }
        });

        applyTouchPitchMode();
        postEvent({ type: "MAP_READY" });
      });

      window.handleMapCommand = function (cmd) {
        if (!cmd) return;
        if (typeof cmd === "string") {
          try {
            cmd = JSON.parse(cmd);
          } catch (e) {
            return;
          }
        }

        switch (cmd.type) {
          case "FLY_TO_BUILDING":
            if (cmd.buildingId) {
              flyToBuilding(cmd.buildingId);
            }
            break;

          case "SELECT_BUILDING":
            if (cmd.buildingId) {
              flyToBuilding(cmd.buildingId);
            } else {
              setSelectedBuilding(null);
            }
            break;

          case "RESET_CAMERA":
            if (typeof cmd.is3D === "boolean") {
              is3DMode = cmd.is3D;
              applyTouchPitchMode();
            }
            map.stop();
            map.flyTo({
              center: INITIAL_CENTER,
              zoom: INITIAL_ZOOM,
              pitch: is3DMode ? INITIAL_PITCH : 0,
              bearing: is3DMode ? INITIAL_BEARING : 0,
              duration: 750,
              essential: true
            });
            break;

          case "TOGGLE_3D":
            is3DMode = !!cmd.is3D;
            applyTouchPitchMode();
            map.stop();
            map.easeTo({
              pitch: is3DMode ? INITIAL_PITCH : 0,
              bearing: is3DMode ? INITIAL_BEARING : 0,
              duration: 480,
              essential: true
            });
            break;

          case "ZOOM":
            var nextZoom = Math.max(
              14.2,
              Math.min(19.5, map.getZoom() + (cmd.delta || 0))
            );
            map.easeTo({
              zoom: nextZoom,
              duration: 240,
              essential: true
            });
            break;

          case "SET_FILTER":
            applyFilter(cmd.visibleIds);
            break;
        }
      };
    })();
  </script>
</body>
</html>`;
}
