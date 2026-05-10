
"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BaseSpot, Report, EnvironmentalStatus } from '@/hooks/use-reports';
import { TreePine, AlertTriangle, Navigation, Sparkles, Wind, Droplets, Mountain } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

const createCustomIcon = (status: EnvironmentalStatus) => {
  const isSafe = status === 'safe';
  const color = isSafe ? 'text-primary' : 'text-destructive';
  const bgColor = isSafe ? 'bg-primary/20' : 'bg-destructive/20';
  const borderColor = isSafe ? 'border-primary' : 'border-destructive';
  const IconComponent = isSafe ? TreePine : AlertTriangle;

  const html = renderToStaticMarkup(
    <div className={`relative flex items-center justify-center w-10 h-10 rounded-full ${bgColor} border-2 ${borderColor} shadow-lg backdrop-blur-sm transition-transform hover:scale-110`}>
      <IconComponent className={`w-6 h-6 ${color}`} />
      <div className={`absolute -bottom-1 w-2 h-2 rotate-45 ${borderColor} border-r-2 border-b-2 bg-inherit`} />
    </div>
  );

  return L.divIcon({
    html,
    className: 'custom-div-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });
};

const safeIcon = typeof window !== 'undefined' ? createCustomIcon('safe') : null;
const pollutedIcon = typeof window !== 'undefined' ? createCustomIcon('polluted') : null;

interface LeafletMapProps {
  reports: Report[];
  natureSpots: BaseSpot[];
  center: [number, number];
  onMapClick?: (lat: number, lng: number) => void;
  filter: string;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 12, { animate: true });
  }, [center, map]);
  return null;
}

function MapClickHandler({ onClick }: { onClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function LeafletMap({ reports, natureSpots, center, onMapClick, filter }: LeafletMapProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return (
    <div className="w-full h-full bg-background flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      <p className="font-headline font-bold text-primary animate-pulse tracking-tight">Ecolens Scanning Terrain...</p>
    </div>
  );

  const filteredSpots = [...natureSpots, ...reports].filter(spot => {
    if (filter === 'all') return true;
    return spot.category === filter;
  });

  return (
    <MapContainer 
      center={center} 
      zoom={14} 
      scrollWheelZoom={true} 
      className="w-full h-full grayscale-[0.2] contrast-[1.1]"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; Ecolens AI - India Environmental Status'
        url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
      />
      
      <ChangeView center={center} />
      <MapClickHandler onClick={onMapClick} />

      {filteredSpots.map((spot) => (
        <Marker 
          key={spot.id} 
          position={[spot.lat, spot.lng]} 
          icon={spot.status === 'safe' ? safeIcon! : pollutedIcon!}
        >
          <Popup className="custom-popup">
            <div className="p-3 min-w-[240px]">
              <div className={`flex items-center gap-2 font-bold mb-2 w-fit px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider ${
                spot.status === 'safe' ? 'text-primary bg-primary/10' : 'text-destructive bg-destructive/10'
              }`}>
                {spot.category === 'air' && <Wind size={12} />}
                {spot.category === 'water' && <Droplets size={12} />}
                {spot.category === 'land' && <Mountain size={12} />}
                {spot.category === 'nature' && <TreePine size={12} />}
                <span>{spot.status === 'safe' ? 'SAFE ZONE' : 'POLLUTED AREA'}</span>
              </div>
              <h3 className="font-headline font-bold text-base leading-tight text-foreground">{spot.title}</h3>
              <p className="text-xs text-muted-foreground mt-2 line-clamp-3 leading-relaxed">{spot.description}</p>
              
              <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">
                  Status: <span className={spot.status === 'safe' ? 'text-primary' : 'text-destructive'}>{spot.status.toUpperCase()}</span>
                </span>
                <button className="text-[10px] font-bold text-primary flex items-center gap-1 hover:underline">
                  <Navigation size={10} /> Navigate
                </button>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
