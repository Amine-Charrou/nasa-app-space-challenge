import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import { Feature, Polygon, FeatureCollection } from 'geojson';
import * as h3 from 'h3-js';
import { Button, Select, Space } from 'antd';
import { LayerControls } from './LayerControls';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface HexData {
  h3_index: string;
  lat: number;
  lon: number;
  uhi_intensity: number;
  severity_level: number;
  is_hotspot: boolean;
}

interface HexMapProps {
  hexData: HexData[];
  selectedLayer: 'heat' | 'green' | 'population';
  onHexClick: (hexIndex: string) => void;
  onBoundsChange?: (bbox: string) => void;
}

export const HexMap: React.FC<HexMapProps> = ({ 
  hexData, 
  selectedLayer, 
  onHexClick,
  onBoundsChange 
}) => {
  const [geoJsonFeatures, setGeoJsonFeatures] = useState<Feature<Polygon>[]>([]);
  const [selectedLayer2, setSelectedLayer2] = useState<'heat' | 'green' | 'population'>('heat');

  useEffect(() => {
    // Convert H3 data to GeoJSON features
    const features = hexData.map(hex => {
      // Generate H3 boundary (demo - in production would use actual H3 boundaries)
      const centerLat = hex.lat;
      const centerLon = hex.lon;
      const size = 0.002; // Hex size

      // Create a simple hexagon approximation
      const hexBoundary = [
        [centerLon - size, centerLat + size],
        [centerLon + size, centerLat + size],
        [centerLon + size * 1.5, centerLat],
        [centerLon + size, centerLat - size],
        [centerLon - size, centerLat - size],
        [centerLon - size * 1.5, centerLat],
        [centerLon - size, centerLat + size]
      ];

      return {
        type: 'Feature' as const,
        properties: {
          h3_index: hex.h3_index,
          uhi_intensity: hex.uhi_intensity,
          severity_level: hex.severity_level,
          is_hotspot: hex.is_hotspot,
          lat: hex.lat,
          lon: hex.lon
        },
        geometry: {
          type: 'Polygon' as const,
          coordinates: [hexBoundary]
        }
      };
    });

    setGeoJsonFeatures(features);
  }, [hexData]);

  const getHexColor = (properties: any): string => {
    switch (selectedLayer2) {
      case 'heat':
        const intensity = properties.uhi_intensity || 0;
        if (properties.is_hotspot) return '#d73027';
        if (intensity > 0.6) return '#fc8d59';
        if (intensity > 0.3) return '#fee08b';
        return '#abd9e9';
      case 'green':
        return properties.is_hotspot ? '#2166ac' : '#92c5de';
      case 'population':
        return properties.severity_level > 3 ? '#67001f' : '#f7f7f7';
      default:
        return '#ffffff';
    }
  };

  const hexStyle = (feature?: any) => {
    const isHotspot = feature?.properties?.is_hotspot;
    return {
      fillColor: getHexColor(feature?.properties),
      weight: isHotspot ? 3 : 1,
      opacity: 0.9,
      color: isHotspot ? '#ff4d4f' : '#666666',
      fillOpacity: isHotspot ? 0.8 : 0.6,
      dashArray: isHotspot ? '5, 5' : undefined
    };
  };

  const onEachFeature = (feature: any, layer: any) => {
    const props = feature?.properties ?? {};
    layer.on({
      click: () => {
        onHexClick(props.h3_index ?? '');
      },
      mouseover: (e: any) => {
        const isHotspot = props.is_hotspot;
        e.target.setStyle({
          weight: isHotspot ? 4 : 3,
          color: isHotspot ? '#ff4d4f' : '#1890ff',
          fillOpacity: 0.95,
          opacity: 1
        });
        e.target.bringToFront();
      },
      mouseout: (e: any) => {
        const isHotspot = props.is_hotspot;
        e.target.setStyle({
          weight: isHotspot ? 3 : 1,
          color: isHotspot ? '#ff4d4f' : '#666666',
          fillOpacity: isHotspot ? 0.8 : 0.6,
          opacity: 0.9,
          dashArray: isHotspot ? '5, 5' : undefined
        });
      }
    });

    const severityColor = props.severity_level >= 3 ? '#d73027' : props.severity_level >= 2 ? '#f46d43' : '#52c41a';
    const popupContent = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; min-width: 200px; padding: 8px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 12px; border-radius: 8px 8px 0 0; margin: -8px -8px 8px -8px;">
          <strong>🔥 Heat Analysis</strong>
        </div>
        <div style="display: grid; gap: 6px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: 600; color: #2c3e50;">H3 Index:</span>
            <span style="font-family: monospace; background: #f8f9fa; padding: 2px 6px; border-radius: 4px; font-size: 11px;">${props.h3_index ?? 'N/A'}</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: 600; color: #2c3e50;">UHI Intensity:</span>
            <span style="color: ${severityColor}; font-weight: bold;">${props.uhi_intensity !== undefined ? Number(props.uhi_intensity).toFixed(2) : 'N/A'}</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: 600; color: #2c3e50;">Severity Level:</span>
            <span style="background: ${severityColor}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: bold;">${props.severity_level ?? 'N/A'}/4</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: 600; color: #2c3e50;">Hotspot Status:</span>
            <span style="color: ${props.is_hotspot ? '#d73027' : '#52c41a'}; font-weight: bold;">${props.is_hotspot ? '🚨 CRITICAL' : '✅ SAFE'}</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 4px; border-top: 1px solid #e8e8e8;">
            <span style="font-weight: 600; color: #2c3e50; font-size: 11px;">Coordinates:</span>
            <span style="font-family: monospace; font-size: 10px; color: #666;">${props.lat !== undefined ? Number(props.lat).toFixed(4) : 'N/A'}, ${props.lon !== undefined ? Number(props.lon).toFixed(4) : 'N/A'}</span>
          </div>
        </div>
      </div>
    `;
    layer.bindPopup(popupContent);
  };

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      {/* Enhanced Layer Controls */}
      <LayerControls
        selectedLayer={selectedLayer2}
        onLayerChange={setSelectedLayer2}
      />

      {/* Map */}
      <MapContainer
        center={[34.0522, -118.2437]} // Los Angeles
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© OpenStreetMap contributors | NASA AI Models: Prithvi-EO, Granite LST'
        />

        {geoJsonFeatures.length > 0 && (
          <GeoJSON
            key={selectedLayer2} // Force re-render on layer change
            data={{
              type: 'FeatureCollection',
              features: geoJsonFeatures
            } as FeatureCollection<Polygon>}
            style={hexStyle}
            onEachFeature={onEachFeature}
          />
        )}
      </MapContainer>
    </div>
  );
};
