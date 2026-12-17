import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

maplibregl.setWorkerUrl(`${import.meta.env.BASE_URL}maplibre-worker.mjs`);
import { Compass, Grid2x2, Layers, Map as MapIcon, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  ALL_PLOTS,
  LOCATIONS,
  SITE_CONFIG,
  formatShortPrice,
  type LocationItem,
  type PlotItem,
} from '../data/catalog';

interface KazanMapProps {
  selectedLocation: LocationItem | null;
  selectedPlot: PlotItem | null;
  hoveredLocationId: string | null;
  onSelectLocation: (loc: LocationItem) => void;
  onSelectPlot: (plot: PlotItem) => void;
  onResetOverview: () => void;
}

function buildMapStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      scheme: {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 18,
        attribution: '© Esri, OpenStreetMap',
      },
      satellite: {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 18,
        attribution: '© Esri World Imagery',
      },
      satLabels: {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 18,
      },
    },
    layers: [
      {
        id: 'scheme-layer',
        type: 'raster',
        source: 'scheme',
        layout: { visibility: 'visible' },
      },
      {
        id: 'satellite-layer',
        type: 'raster',
        source: 'satellite',
        layout: { visibility: 'none' },
      },
      {
        id: 'sat-labels-layer',
        type: 'raster',
        source: 'satLabels',
        layout: { visibility: 'none' },
        paint: { 'raster-opacity': 0.9 },
      },
    ],
  };
}

function getAllLocationsBounds(): maplibregl.LngLatBounds {
  const bounds = new maplibregl.LngLatBounds();
  LOCATIONS.forEach((loc) => bounds.extend(loc.coords));
  return bounds;
}

export function KazanMap({
  selectedLocation,
  selectedPlot,
  hoveredLocationId,
  onSelectLocation,
  onSelectPlot,
  onResetOverview,
}: KazanMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const locationMarkersRef = useRef<
    Map<string, { marker: maplibregl.Marker; el: HTMLButtonElement }>
  >(new Map());
  const plotMarkersRef = useRef<maplibregl.Marker[]>([]);

  const [layerMode, setLayerMode] = useState<'scheme' | 'satellite'>('scheme');
  const [showCadastre, setShowCadastre] = useState(true);
  const [is3D, setIs3D] = useState(true);
  const [mapReady, setMapReady] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Initialize MapLibre once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildMapStyle(),
      center: SITE_CONFIG.overviewCenter,
      zoom: 9.2,
      pitch: 14,
      bearing: 0,
      maxZoom: 18.2,
      minZoom: 8.2,
      attributionControl: false,
    });

    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

    map.on('load', () => {
      // Neighboring cadastral parcels from NSPD (appear smoothly when zooming in)
      map.addSource('cadastral-context', {
        type: 'geojson',
        data: `${import.meta.env.BASE_URL}cadastral-context.geojson`,
      });

      map.addLayer({
        id: 'cadastre-neighbor-fill',
        type: 'fill',
        source: 'cadastral-context',
        minzoom: 13.5,
        paint: {
          'fill-color': '#FFFFFF',
          'fill-opacity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            13.8, 0,
            15.0, 0.06,
            17.0, 0.08,
          ],
        },
      });

      map.addLayer({
        id: 'cadastre-neighbor-line',
        type: 'line',
        source: 'cadastral-context',
        minzoom: 13.5,
        paint: {
          'line-color': '#FFFFFF',
          'line-width': [
            'interpolate',
            ['linear'],
            ['zoom'],
            13.8, 0.8,
            16.5, 1.35,
          ],
          'line-opacity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            13.6, 0,
            14.5, 0.52,
            16.2, 0.72,
          ],
        },
      });

      map.addSource('plot-polygons', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      map.addLayer({
        id: 'plot-adjacent-fill',
        type: 'fill',
        source: 'plot-polygons',
        filter: ['==', ['get', 'kind'], 'adjacent'],
        paint: {
          'fill-color': '#FFFFFF',
          'fill-opacity': 0.22,
        },
      });
      map.addLayer({
        id: 'plot-adjacent-line',
        type: 'line',
        source: 'plot-polygons',
        filter: ['==', ['get', 'kind'], 'adjacent'],
        paint: {
          'line-color': '#FFFFFF',
          'line-width': 2.2,
          'line-dasharray': [3, 2],
        },
      });

      map.addLayer({
        id: 'plot-main-fill',
        type: 'fill',
        source: 'plot-polygons',
        filter: ['==', ['get', 'kind'], 'main'],
        paint: {
          'fill-color': '#C07A38',
          'fill-opacity': 0.42,
        },
      });
      map.addLayer({
        id: 'plot-main-line',
        type: 'line',
        source: 'plot-polygons',
        filter: ['==', ['get', 'kind'], 'main'],
        paint: {
          'line-color': '#FFD18C',
          'line-width': 3.5,
        },
      });

      setMapReady(true);
    });

    mapRef.current = map;

    return () => {
      locationMarkersRef.current.forEach(({ marker }) => marker.remove());
      locationMarkersRef.current.clear();
      plotMarkersRef.current.forEach((m) => m.remove());
      plotMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync base layer visibility (Схема / Спутник) + neighbor cadastral color
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const isSat = layerMode === 'satellite';
    map.setLayoutProperty('scheme-layer', 'visibility', isSat ? 'none' : 'visible');
    map.setLayoutProperty('satellite-layer', 'visibility', isSat ? 'visible' : 'none');
    map.setLayoutProperty('sat-labels-layer', 'visibility', isSat ? 'visible' : 'none');

    // Crisp slate lines on light scheme, bright white lines on satellite
    map.setPaintProperty('cadastre-neighbor-line', 'line-color', isSat ? '#FFFFFF' : '#16425B');
    map.setPaintProperty('cadastre-neighbor-fill', 'fill-color', isSat ? '#FFFFFF' : '#16425B');
  }, [layerMode, mapReady]);

  // Sync cadastral neighbor grid visibility toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const vis = showCadastre ? 'visible' : 'none';
    map.setLayoutProperty('cadastre-neighbor-fill', 'visibility', vis);
    map.setLayoutProperty('cadastre-neighbor-line', 'visibility', vis);
  }, [showCadastre, mapReady]);

  // Render Location Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    locationMarkersRef.current.forEach(({ marker }) => marker.remove());
    locationMarkersRef.current.clear();

    LOCATIONS.forEach((loc) => {
      const minPrice = Math.min(...loc.plots.map((p) => p.price));
      const priceText =
        loc.plots.length > 1
          ? `от ${formatShortPrice(minPrice)}`
          : formatShortPrice(minPrice);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vu-marker';
      btn.setAttribute('aria-label', `${loc.name}, ${priceText}`);
      btn.innerHTML = `
        <span class="vu-marker-dot"></span>
        <span class="vu-marker-label">
          <span>${loc.shortName}</span>
          <span class="m-price tabular">${priceText}</span>
        </span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectLocation(loc);
      });

      const isLesnoe = loc.id === 'lesnoe-ozero';
      const marker = new maplibregl.Marker({
        element: btn,
        anchor: isLesnoe ? 'top' : 'bottom',
        offset: isLesnoe ? [0, 8] : [0, -8],
      })
        .setLngLat(loc.coords)
        .addTo(map);

      locationMarkersRef.current.set(loc.id, { marker, el: btn });
    });
  }, [mapReady, onSelectLocation]);

  // Update Location Marker highlight states
  useEffect(() => {
    locationMarkersRef.current.forEach(({ el }, id) => {
      const isSelected = selectedLocation?.id === id;
      const isHovered = hoveredLocationId === id;
      el.classList.toggle('is-active', isSelected);
      el.classList.toggle('is-hovered', isHovered);
      const hideForPlots =
        selectedLocation?.id === id && selectedLocation.plots.length > 1;
      el.style.display = hideForPlots ? 'none' : 'inline-flex';
    });
  }, [selectedLocation, hoveredLocationId]);

  // Render Plot-level markers & real GeoJSON polygons when inside a location
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    plotMarkersRef.current.forEach((m) => m.remove());
    plotMarkersRef.current = [];

    const features: Array<{
      type: 'Feature';
      properties: { kind: string; id: string };
      geometry: { type: 'Polygon'; coordinates: [number, number][][] };
    }> = [];

    // Always render all our plot boundaries so zooming in anywhere reveals exact contours
    ALL_PLOTS.forEach((plot) => {
      if (plot.polygon) {
        features.push({
          type: 'Feature',
          properties: { kind: 'main', id: plot.id },
          geometry: { type: 'Polygon', coordinates: [plot.polygon] },
        });
      }
      if (plot.adjacentPolygon) {
        features.push({
          type: 'Feature',
          properties: { kind: 'adjacent', id: `${plot.id}-adj` },
          geometry: { type: 'Polygon', coordinates: [plot.adjacentPolygon] },
        });
      }
    });

    if (selectedLocation) {
      selectedLocation.plots.forEach((plot) => {
        if (selectedLocation.plots.length > 1) {
          const pin = document.createElement('button');
          pin.type = 'button';
          pin.className = `vu-plot-pin ${selectedPlot?.id === plot.id ? 'is-selected' : ''}`;
          pin.textContent = `${plot.shortTitle} · ${formatShortPrice(plot.price)}`;
          pin.addEventListener('click', (e) => {
            e.stopPropagation();
            onSelectPlot(plot);
          });
          const marker = new maplibregl.Marker({ element: pin, anchor: 'bottom', offset: [0, -6] })
            .setLngLat(plot.coords)
            .addTo(map);
          plotMarkersRef.current.push(marker);
        }
      });
    }

    const src = map.getSource('plot-polygons') as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData({ type: 'FeatureCollection', features });
    }
  }, [selectedLocation, selectedPlot, mapReady, onSelectPlot]);

  // Smooth authored camera flyTo when location / plot changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const cameraAction = reducedMotion ? 'jumpTo' : 'flyTo';
    const isNarrow = window.innerWidth < 960;

    if (selectedPlot) {
      setLayerMode('satellite');
      map[cameraAction]({
        center: selectedPlot.coords,
        zoom: selectedPlot.polygon ? 17.5 : 16.2,
        pitch: is3D ? 42 : 0,
        bearing: selectedLocation?.bearing ?? 0,
        padding: isNarrow ? { top: 64, bottom: 420, left: 20, right: 20 } : { top: 40, bottom: 70, left: 40, right: 40 },
        duration: 1100,
        essential: true,
      });
      return;
    }

    if (selectedLocation) {
      setLayerMode('satellite');
      map[cameraAction]({
        center: selectedLocation.coords,
        zoom: selectedLocation.zoom,
        pitch: is3D ? selectedLocation.pitch : 0,
        bearing: selectedLocation.bearing,
        padding: isNarrow ? { top: 64, bottom: 420, left: 20, right: 20 } : { top: 40, bottom: 70, left: 40, right: 40 },
        duration: 1200,
        essential: true,
      });
      return;
    }

    setLayerMode('scheme');
    map.fitBounds(getAllLocationsBounds(), {
      padding: isNarrow
        ? { top: 76, bottom: 96, left: 68, right: 92 }
        : { top: 96, bottom: 108, left: 100, right: 120 },
      pitch: is3D ? 14 : 0,
      bearing: 0,
      duration: reducedMotion ? 0 : 950,
      maxZoom: isNarrow ? 9.4 : 10.2,
    });
  }, [selectedLocation, selectedPlot, mapReady, is3D, reducedMotion]);

  const handleToggle3D = () => {
    const next = !is3D;
    setIs3D(next);
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      pitch: next ? (selectedLocation ? 42 : 14) : 0,
      duration: reducedMotion ? 0 : 450,
    });
  };

  return (
    <div className="map-stage">
      <div
        ref={containerRef}
        className="map-container"
        aria-label="Интерактивная карта участков Казани"
      />

      {/* Top HUD */}
      <div className="map-hud-top">
        <div className="map-hud-group">
          {selectedLocation ? (
            <button type="button" className="hud-pill" onClick={onResetOverview}>
              <RotateCcw size={15} strokeWidth={2} />
              <span>Обзор Казани</span>
            </button>
          ) : (
            <div className="hud-pill hud-hint" style={{ cursor: 'default' }}>
              <MapIcon size={15} strokeWidth={2} />
              <span>Нажмите на точку локации</span>
            </div>
          )}
        </div>

        <div className="map-hud-group">
          <div className="hud-seg" role="group" aria-label="Слой карты">
            <button
              type="button"
              className={`hud-seg-btn ${layerMode === 'scheme' ? 'active' : ''}`}
              onClick={() => setLayerMode('scheme')}
            >
              <MapIcon size={14} strokeWidth={2} />
              Схема
            </button>
            <button
              type="button"
              className={`hud-seg-btn ${layerMode === 'satellite' ? 'active' : ''}`}
              onClick={() => setLayerMode('satellite')}
            >
              <Layers size={14} strokeWidth={2} />
              Спутник
            </button>
          </div>

          <button
            type="button"
            className={`hud-pill hud-cadastre ${showCadastre ? 'active' : ''}`}
            onClick={() => setShowCadastre((v) => !v)}
            title="Показать границы соседних участков по кадастру"
          >
            <Grid2x2 size={15} strokeWidth={2} />
            <span>Границы</span>
          </button>

          <button
            type="button"
            className={`hud-pill hud-3d ${is3D ? 'active' : ''}`}
            onClick={handleToggle3D}
            title="Переключить 3D-наклон карты"
          >
            <Compass size={15} strokeWidth={2} />
            3D
          </button>
        </div>
      </div>

      {/* Custom Zoom Buttons */}
      <div className="map-zoom-stack" aria-label="Масштаб карты">
        <button
          type="button"
          className="zoom-btn"
          aria-label="Приблизить"
          onClick={() => mapRef.current?.zoomIn({ duration: reducedMotion ? 0 : 280 })}
        >
          <Plus size={18} strokeWidth={2} />
        </button>
        <button
          type="button"
          className="zoom-btn"
          aria-label="Отдалить"
          onClick={() => mapRef.current?.zoomOut({ duration: reducedMotion ? 0 : 280 })}
        >
          <Minus size={18} strokeWidth={2} />
        </button>
      </div>

      {/* Bottom Floating Location Switcher */}
      <div className="map-bottom-bar" role="navigation" aria-label="Быстрый выбор локации">
        {LOCATIONS.map((loc) => {
          const minPrice = Math.min(...loc.plots.map((p) => p.price));
          const active = selectedLocation?.id === loc.id;
          return (
            <button
              key={loc.id}
              type="button"
              className={`loc-chip ${active ? 'active' : ''}`}
              onClick={() => onSelectLocation(loc)}
            >
              <span>{loc.shortName}</span>
              <span className="loc-chip-price tabular">
                {loc.plots.length > 1
                  ? `от ${formatShortPrice(minPrice)}`
                  : formatShortPrice(minPrice)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
