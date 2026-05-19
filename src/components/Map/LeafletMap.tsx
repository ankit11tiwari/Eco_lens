"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BaseSpot, Report, EnvironmentalStatus } from '@/hooks/use-reports';
import { TreePine, AlertTriangle, Wind, Droplets, Mountain, MapPin } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

const createCustomIcon = (status: EnvironmentalStatus) => {
  const isSafe = status === 'safe';
  const color = isSafe ? 'text-[#2d6a4f]' : 'text-rose-500';
  const bgColor = isSafe ? 'bg-emerald-50' : 'bg-rose-50';
  const borderColor = isSafe ? 'border-[#2d6a4f]' : 'border-rose-500';
  const IconComponent = isSafe ? TreePine : AlertTriangle;

  const html = renderToStaticMarkup(
    <div className={`relative flex items-center justify-center w-10 h-10 rounded-2xl ${bgColor} border-2 ${borderColor} shadow-xl backdrop-blur-sm transition-transform hover:scale-110`}>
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

const createUserLocationIcon = () => {
  const html = renderToStaticMarkup(
    <div className="relative flex items-center justify-center w-8 h-8">
      <div className="absolute w-full h-full bg-blue-500/20 rounded-full animate-ping" />
      <div className="relative w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
        <div className="w-1.5 h-1.5 bg-white rounded-full" />
      </div>
    </div>
  );

  return L.divIcon({
    html,
    className: 'custom-div-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const safeIcon = typeof window !== 'undefined' ? createCustomIcon('safe') : null;
const pollutedIcon = typeof window !== 'undefined' ? createCustomIcon('polluted') : null;
const userLocationIcon = typeof window !== 'undefined' ? createUserLocationIcon() : null;

interface LeafletMapProps {
  reports: Report[];
  natureSpots: BaseSpot[];
  center: [number, number];
  userLocation: [number, number] | null;
  onMapClick?: (lat: number, lng: number) => void;
  onSelectSpot?: (spot: BaseSpot | Report) => void;
  filter: string;
}

const INDIA_BOUNDS = L.latLngBounds(
  L.latLng(6.5, 68.1),
  L.latLng(35.5, 97.4)
);

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 12, {
        animate: true,
        duration: 1.5 
      });
    }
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

export default function LeafletMap({ reports, natureSpots, center, userLocation, onMapClick, onSelectSpot, filter }: LeafletMapProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return (
    <div className="w-full h-full bg-background flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      <p className="font-headline font-bold text-primary animate-pulse tracking-tight uppercase text-xs">Ecolens Scanning India...</p>
    </div>
  );

  const allSpots = [...natureSpots, ...reports];
  const filteredSpots = allSpots.filter(spot => {
    if (filter === 'all') return true;
    return spot.category === filter;
  });

  return (
    <MapContainer 
      center={center} 
      zoom={5} 
      minZoom={4}
      maxBounds={INDIA_BOUNDS}
      maxBoundsViscosity={1.0}
      scrollWheelZoom={true} 
      className="w-full h-full grayscale-[0.2] contrast-[1.1]"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; Ecolens AI - India Environmental Status'
        url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
      />
      
      <MapController center={center} />
      <MapClickHandler onClick={onMapClick} />

      {/* User Current Location Marker */}
      {userLocation && (
        <Marker position={userLocation} icon={userLocationIcon!} zIndexOffset={1000}>
          <Popup className="custom-popup" closeButton={false}>
            <div className="p-3 text-center">
              <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest">You are here</p>
              <p className="text-xs font-bold text-muted-foreground mt-1">Live GPS Coordinates Active</p>
            </div>
          </Popup>
        </Marker>
      )}

      {filteredSpots.map((spot) => (
        <Marker 
          key={spot.id} 
          position={[spot.lat, spot.lng]} 
          icon={spot.status === 'safe' ? safeIcon! : pollutedIcon!}
          eventHandlers={{
            click: () => onSelectSpot?.(spot)
          }}
        >
          <Popup className="custom-popup" closeButton={false}>
            <div className="p-4 min-w-[260px] max-w-[300px]">
              <div className={`flex items-center gap-2 font-black mb-3 w-fit px-3 py-1 rounded-lg text-[9px] uppercase tracking-widest ${
                spot.status === 'safe' ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
              }`}>
                {spot.category === 'air' && <Wind size={12} />}
                {spot.category === 'water' && <Droplets size={12} />}
                {spot.category === 'land' && <Mountain size={12} />}
                {spot.category === 'nature' && <TreePine size={12} />}
                <span>{spot.status === 'safe' ? 'SAFE HAVEN' : 'POLLUTION ALERT'}</span>
              </div>
              
              <h3 className="font-black text-lg leading-tight text-foreground mb-1">{spot.title}</h3>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3 border-b border-border pb-2">
                {spot.category} Domain Analysis
              </p>
              
              <p className="text-xs text-muted-foreground leading-relaxed font-bold italic mb-4">"{spot.description}"</p>
              
              {spot.status === 'polluted' && spot.remediationSuggestion && (
                <div className="bg-[#2d6a4f]/5 rounded-xl p-3 border border-[#2d6a4f]/10">
                  <p className="text-[9px] font-black uppercase text-[#2d6a4f] mb-1">AI Remediation Plan</p>
                  <p className="text-[10px] font-bold text-muted-foreground leading-tight">{spot.remediationSuggestion}</p>
                </div>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}