"use client";

import { useEffect, useRef, useState } from "react";
import {
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
  type StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  ArrowUpRight,
  Crosshair,
  Layers,
  MapPin,
  Minus,
  Orbit,
  Plus,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { ScrollReveal, SplitTextReveal } from "@/components/motion/primitives";

const MAIN_OFFICE = {
  name: "Polished by Evestar — Main Office",
  address: "Walnut Street, East Legon",
  city: "Accra, Ghana",
  coords: [-0.151779, 5.638803] as [number, number], // [lng, lat]
  zoom: 16.2,
  pitch: 64,
  bearing: -24,
};

const CARTO_POSITRON_STYLE =
  "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

// The bundler can't locate MapLibre's web worker on its own ("Worker failed to load").
// Serve the prebuilt worker from /public instead. Copy it there with:
//   cp node_modules/maplibre-gl/dist/maplibre-gl-csp-worker.js public/
if (typeof window !== "undefined") {
  setWorkerUrl("/maplibre-gl-worker.js");
}

// Vector tiles (OpenMapTiles schema) used for 3D buildings when the base style
// has no vector source of its own (e.g. the raster OSM fallback).
const BUILDINGS_FALLBACK_SOURCE_ID = "accra-buildings-fallback";
const BUILDINGS_FALLBACK_TILEJSON = "https://tiles.openfreemap.org/planet";

const OSM_FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "&copy; OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm-tiles",
      type: "raster",
      source: "osm",
      paint: {
        "raster-saturation": -0.75,
        "raster-contrast": 0.08,
      },
    },
  ],
};

function makeOfficeBuildingGeoJSON(coords: [number, number], halfWidthMeters = 22, halfDepthMeters = 16) {
  const [lng, lat] = coords;
  const earthRadius = 6378137;
  const latRad = (lat * Math.PI) / 180;
  const dLng = (halfWidthMeters / (earthRadius * Math.cos(latRad))) * (180 / Math.PI);
  const dLat = (halfDepthMeters / earthRadius) * (180 / Math.PI);

  return {
    type: "FeatureCollection" as const,
    features: [
      {
        type: "Feature" as const,
        properties: {},
        geometry: {
          type: "Polygon" as const,
          coordinates: [
            [
              [lng - dLng, lat - dLat],
              [lng + dLng, lat - dLat],
              [lng + dLng, lat + dLat],
              [lng - dLng, lat + dLat],
              [lng - dLng, lat - dLat],
            ],
          ],
        },
      },
    ],
  };
}

export function AccraServiceMap({
  eyebrow = "Our main office",
  title = "Visit Us on Walnut Street, East Legon",
  subtitle = "Explore our main office in East Legon, Accra in 3D — rotate, zoom, or open directions in Google Maps.",
}: {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const fallbackAppliedRef = useRef(false);

  const [is3D, setIs3D] = useState(true);
  const [isOrbiting, setIsOrbiting] = useState(false);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    setWorkerUrl("/maplibre-gl-worker.js");

    const map = new MapLibreMap({
      container,
      style: CARTO_POSITRON_STYLE,
      center: MAIN_OFFICE.coords,
      zoom: MAIN_OFFICE.zoom,
      pitch: MAIN_OFFICE.pitch,
      bearing: MAIN_OFFICE.bearing,
      dragRotate: true,
      touchZoomRotate: true,
      touchPitch: true,
      pitchWithRotate: true,
      canvasContextAttributes: { antialias: true },
      attributionControl: false,
    });

    mapRef.current = map;

    // Add architectural callout pin immediately so it's always visible
    const pin = document.createElement("button");
    pin.type = "button";
    pin.setAttribute("aria-label", "Polished by Evestar Main Office — Walnut Street, East Legon");
    pin.className = "cursor-pointer focus:outline-none";
    pin.innerHTML = `
      <div class="flex flex-col items-start rounded-md bg-[#0f172a] px-3 py-2 text-left text-white shadow-xl transition-transform duration-300 hover:scale-105">
        <span class="block text-[9px] font-medium uppercase tracking-wider text-emerald-300">Main Office</span>
        <span class="block text-xs font-semibold leading-tight">Walnut St · East Legon</span>
      </div>
      <div class="mx-auto h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent border-t-[#0f172a]"></div>
    `;

    pin.addEventListener("click", () => {
      map.flyTo({
        center: MAIN_OFFICE.coords,
        zoom: MAIN_OFFICE.zoom,
        pitch: 58,
        bearing: MAIN_OFFICE.bearing,
        duration: 900,
      });
    });

    markerRef.current = new Marker({ element: pin, anchor: "bottom" })
      .setLngLat(MAIN_OFFICE.coords)
      .addTo(map);

    function add3DLayers() {
      try {
        apply3DLayers();
      } catch (err) {
        // Never let a 3D-layer problem blank the base map
        console.error("[AccraServiceMap] 3D layer setup failed:", err);
      }
    }

    function apply3DLayers() {
      const style = map.getStyle();
      if (!style) return;
      const layers = style.layers ?? [];

      // Crisp directional lighting for 3D building faces and roofs
      map.setLight({
        anchor: "viewport",
        color: "#ffffff",
        intensity: 0.75,
        position: [1.4, 210, 35],
      });

      // Hide flat 2D building fills so 3D extrusions render cleanly
      for (const layer of layers) {
        if (layer.type === "fill" && layer.id.toLowerCase().includes("building")) {
          map.setLayoutProperty(layer.id, "visibility", "none");
        }
      }

      const firstSymbolLayerId = layers.find((l) => l.type === "symbol")?.id;

      let vectorSourceId = Object.keys(style.sources ?? {}).find(
        (key) => style.sources[key]?.type === "vector"
      );

      // The raster OSM fallback has no building data, so add a vector source
      if (!vectorSourceId) {
        if (!map.getSource(BUILDINGS_FALLBACK_SOURCE_ID)) {
          map.addSource(BUILDINGS_FALLBACK_SOURCE_ID, {
            type: "vector",
            url: BUILDINGS_FALLBACK_TILEJSON,
          });
        }
        vectorSourceId = BUILDINGS_FALLBACK_SOURCE_ID;
      }

      if (vectorSourceId && !map.getLayer("accra-3d-buildings")) {
        map.addLayer(
          {
            id: "accra-3d-buildings",
            source: vectorSourceId,
            "source-layer": "building",
            type: "fill-extrusion",
            minzoom: 12,
            paint: {
              "fill-extrusion-color": [
                "interpolate",
                ["linear"],
                ["coalesce", ["get", "render_height"], ["get", "height"], 14],
                0,
                "#dbe2ea",
                18,
                "#b8c4d0",
                45,
                "#8899aa",
              ],
              "fill-extrusion-height": [
                "max",
                18,
                ["*", 1.8, ["coalesce", ["get", "render_height"], ["get", "height"], 14]],
              ],
              "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
              "fill-extrusion-vertical-gradient": true,
              "fill-extrusion-opacity": 0.95,
            },
          },
          firstSymbolLayerId
        );
      }

      if (!map.getSource("main-office-podium")) {
        map.addSource("main-office-podium", {
          type: "geojson",
          data: makeOfficeBuildingGeoJSON(MAIN_OFFICE.coords, 30, 22),
        });
      }

      if (!map.getLayer("main-office-podium-extrusion")) {
        map.addLayer(
          {
            id: "main-office-podium-extrusion",
            type: "fill-extrusion",
            source: "main-office-podium",
            paint: {
              "fill-extrusion-color": "#14b8a6",
              "fill-extrusion-height": 10,
              "fill-extrusion-base": 0,
              "fill-extrusion-vertical-gradient": true,
              "fill-extrusion-opacity": 0.85,
            },
          },
          firstSymbolLayerId
        );
      }

      if (!map.getSource("main-office-beacon")) {
        map.addSource("main-office-beacon", {
          type: "geojson",
          data: makeOfficeBuildingGeoJSON(MAIN_OFFICE.coords, 18, 13),
        });
      }

      if (!map.getLayer("main-office-extrusion")) {
        map.addLayer(
          {
            id: "main-office-extrusion",
            type: "fill-extrusion",
            source: "main-office-beacon",
            paint: {
              "fill-extrusion-color": "#0f766e",
              "fill-extrusion-height": 52,
              "fill-extrusion-base": 0,
              "fill-extrusion-vertical-gradient": true,
              "fill-extrusion-opacity": 0.96,
            },
          },
          firstSymbolLayerId
        );
      }

      map.resize();
    }

    let styleLoaded = false;

    function applyFallbackStyle() {
      if (fallbackAppliedRef.current) return;
      fallbackAppliedRef.current = true;
      map.setStyle(OSM_FALLBACK_STYLE);
    }

    map.on("style.load", () => {
      styleLoaded = true;
      add3DLayers();
    });
    // Safety net: make sure layers are added once everything has loaded
    map.on("load", add3DLayers);

    map.on("error", (e) => {
      console.warn("[AccraServiceMap] map error:", e?.error ?? e);
      // Tile/source errors are common and must not replace the vector style
      const err = e as unknown as { sourceId?: string; tile?: unknown };
      if (!styleLoaded && !err.sourceId && !err.tile) applyFallbackStyle();
    });

    // If the base style never loads (blocked/slow network), fall back to OSM
    const styleTimeout = window.setTimeout(() => {
      if (!styleLoaded) applyFallbackStyle();
    }, 8000);

    map.on("dragstart", () => {
      setIsOrbiting(false);
    });

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(container);

    return () => {
      window.clearTimeout(styleTimeout);
      resizeObserver.disconnect();
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isOrbiting) return;
    let rafId = 0;
    let lastTime = performance.now();

    const spin = (now: number) => {
      const map = mapRef.current;
      if (!map) return;
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      map.setBearing((map.getBearing() + dt * 12) % 360);
      rafId = requestAnimationFrame(spin);
    };

    rafId = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(rafId);
  }, [isOrbiting]);

  function handleToggle3D() {
    const next = !is3D;
    setIs3D(next);
    mapRef.current?.easeTo({
      pitch: next ? MAIN_OFFICE.pitch : 0,
      duration: 600,
    });
  }

  function handleRotate(delta: number) {
    setIsOrbiting(false);
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      bearing: map.getBearing() + delta,
      duration: 500,
    });
  }

  function handleReset() {
    setIsOrbiting(false);
    mapRef.current?.flyTo({
      center: MAIN_OFFICE.coords,
      zoom: MAIN_OFFICE.zoom,
      pitch: is3D ? MAIN_OFFICE.pitch : 0,
      bearing: MAIN_OFFICE.bearing,
      duration: 900,
    });
  }

  function handleZoom(delta: number) {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      zoom: map.getZoom() + delta,
      duration: 300,
    });
  }

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${MAIN_OFFICE.coords[1]},${MAIN_OFFICE.coords[0]}`;

  return (
    <section className="container-page py-10 md:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <ScrollReveal direction="up" distance={14}>
            <p className="eyebrow">{eyebrow}</p>
          </ScrollReveal>
          <SplitTextReveal
            as="h2"
            text={title}
            className="mt-2.5 text-3xl leading-tight text-primary md:text-4xl"
          />
          <p className="mt-2.5 max-w-2xl text-sm text-muted-foreground md:text-base">{subtitle}</p>
        </div>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-mint"
        >
          <MapPin className="size-3.5 text-accent" />
          Open in Google Maps
          <ArrowUpRight className="size-3.5" />
        </a>
      </div>

      {/* Full-Width 3D Map Frame */}
      <div
        role="region"
        aria-label="Interactive 3D map of Polished by Evestar main office in East Legon, Accra"
        className="relative h-[24rem] w-full overflow-hidden rounded-[2rem] sm:h-[30rem] lg:h-[36rem]"
      >
        <div ref={mapContainerRef} className="h-full w-full" style={{ width: "100%", height: "100%" }} />

        {/* Top-Right View Controls (3D Toggle, Rotate Left/Right, Auto-Orbit, Recenter) */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1 rounded-lg bg-white/95 p-1 shadow-md backdrop-blur-sm">
          <button
            type="button"
            onClick={handleToggle3D}
            aria-pressed={is3D}
            aria-label={is3D ? "Switch to 2D top-down view" : "Switch to 3D perspective view"}
            title={is3D ? "Switch to 2D top-down" : "Switch to 3D perspective"}
            className={`flex h-8 cursor-pointer items-center gap-1 rounded-md px-2.5 text-xs font-semibold transition-colors ${is3D ? "bg-primary text-primary-foreground" : "text-primary hover:bg-muted"
              }`}
          >
            <Layers className="size-3.5" />
            {is3D ? "3D" : "2D"}
          </button>
          <button
            type="button"
            onClick={() => handleRotate(-45)}
            title="Rotate left"
            aria-label="Rotate map left"
            className="grid size-8 cursor-pointer place-items-center rounded-md text-primary transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => handleRotate(45)}
            title="Rotate right"
            aria-label="Rotate map right"
            className="grid size-8 cursor-pointer place-items-center rounded-md text-primary transition-colors hover:bg-muted"
          >
            <RotateCw className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsOrbiting((v) => !v)}
            aria-pressed={isOrbiting}
            title={isOrbiting ? "Stop 3D orbit" : "Auto-orbit 3D view"}
            aria-label={isOrbiting ? "Stop 3D orbit" : "Auto-orbit 3D view"}
            className={`grid size-8 cursor-pointer place-items-center rounded-md transition-colors ${isOrbiting ? "bg-accent text-accent-foreground" : "text-primary hover:bg-muted"
              }`}
          >
            <Orbit className="size-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Recenter on Main Office"
            aria-label="Recenter map on Main Office"
            className="grid size-8 cursor-pointer place-items-center rounded-md text-primary transition-colors hover:bg-muted"
          >
            <Crosshair className="size-4" />
          </button>
        </div>

        {/* Bottom-Left Floating Address Card */}
        <div className="absolute bottom-4 left-4 z-10 flex items-center gap-3 rounded-xl bg-white/95 px-4 py-3 shadow-md backdrop-blur-sm">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint text-primary">
            <MapPin className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-primary">{MAIN_OFFICE.address}</p>
            <p className="text-[11px] text-muted-foreground">{MAIN_OFFICE.city}</p>
          </div>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Get directions to Walnut Street, East Legon"
            className="ml-2 grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-accent"
          >
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>

        {/* Bottom-Right Zoom Controls */}
        <div className="absolute right-4 bottom-4 z-10 flex flex-col overflow-hidden rounded-lg bg-white/95 shadow-md backdrop-blur-sm">
          <button
            type="button"
            onClick={() => handleZoom(0.8)}
            aria-label="Zoom in"
            className="grid size-9 cursor-pointer place-items-center text-primary transition-colors hover:bg-muted"
          >
            <Plus className="size-4" />
          </button>
          <div className="mx-2 h-px bg-border" />
          <button
            type="button"
            onClick={() => handleZoom(-0.8)}
            aria-label="Zoom out"
            className="grid size-9 cursor-pointer place-items-center text-primary transition-colors hover:bg-muted"
          >
            <Minus className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}