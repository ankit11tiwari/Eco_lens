
"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BaseSpot, Report } from '@/hooks/use-reports';
import { TreePine, AlertTriangle, Navigation, Sparkles } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

// Custom Marker Icons using Tailwind and Lucide
const createCustomIcon = (type: 'nature' | 'pollution') => {
  const color = type === 'nature' ? 'text-primary' : 'text-destructive';
  const bgColor = type === 'nature' ? 'bg-primary/20' : 'bg-destructive/20';
  const borderColor = type === 'nature' ? 'border-primary' : 'border-destructive';
  const IconComponent = type === 'nature' ? TreePine : AlertTriangle;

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

const natureIcon = typeof window !== 'undefined' ? createCustomIcon('nature') : null;
const pollutionIcon = typeof window !== 'undefined' ? createCustomIcon('pollution') : null;

interface LeafletMapProps {
  reports: Report[];
  natureSpots: BaseSpot[];
  center: [number, number];
  onMapClick?: (lat: number, lng: number) => void;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13, { animate: true });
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

export default function LeafletMap({ reports, natureSpots, center, onMapClick }: LeafletMapProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return (
    <div className="w-full h-full bg-background flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      <p className="font-headline font-bold text-primary animate-pulse tracking-tight">Initializing Green Map Explorer...</p>
    </div>
  );

  return (
    <MapContainer 
      center={center} 
      zoom={14} 
      scrollWheelZoom={true} 
      className="w-full h-full grayscale-[0.2] contrast-[1.1]"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
      />
      
      <ChangeView center={center} />
      <MapClickHandler onClick={onMapClick} />

      {/* Nature Spots */}
      {natureSpots.map((spot) => (
        <Marker key={spot.id} position={[spot.lat, spot.lng]} icon={natureIcon!}>
          <Popup className="custom-popup">
            <div className="p-3 min-w-[220px]">
              <div className="flex items-center gap-2 text-primary font-bold mb-2 bg-primary/10 w-fit px-2 py-0.5 rounded-full text-xs uppercase tracking-wider">
                <TreePine size={14} />
                <span>Nature Haven</span>
              </div>
              <h3 className="font-headline font-bold text-lg leading-tight text-foreground">{spot.title}</h3>
              <p className="text-sm text-muted-foreground mt-2 line-clamp-3 leading-relaxed">{spot.description}</p>
              <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Contributor Spot</span>
                <button className="text-xs font-bold text-primary flex items-center gap-1 hover:underline">
                  <Navigation size={12} /> Directions
                </button>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Pollution Reports */}
      {reports.map((report) => (
        <Marker key={report.id} position={[report.lat, report.lng]} icon={pollutionIcon!}>
          <Popup className="custom-popup">
            <div className="p-3 min-w-[240px]">
              <div className="flex items-center gap-2 text-destructive font-bold mb-2 bg-destructive/10 w-fit px-2 py-0.5 rounded-full text-xs uppercase tracking-wider">
                <AlertTriangle size={14} />
                <span>Issue Reported</span>
              </div>
              <h3 className="font-headline font-bold text-lg leading-tight text-foreground">{report.title}</h3>
              
              {report.pollutionType && (
                <div className="flex items-center gap-1.5 mt-2 mb-2">
                  <Sparkles size={12} className="text-accent" />
                  <span className="text-[10px] font-black uppercase text-accent-foreground/70 bg-accent/20 px-1.5 py-0.5 rounded">
                    AI Classified: {report.pollutionType}
                  </span>
                </div>
              )}
              
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2 leading-relaxed italic">"{report.description}"</p>
              
              {report.imageUrl && (
                <div className="mt-3 rounded-xl overflow-hidden border-2 border-border/50 group">
                  <img src={report.imageUrl} alt="Pollution detail" className="w-full h-28 object-cover transition-transform group-hover:scale-110" />
                </div>
              )}
              
              <div className="mt-4 flex gap-2">
                <button className="flex-1 py-1.5 rounded-lg bg-destructive text-white text-xs font-bold hover:bg-destructive/90 transition-colors">
                  Volunteer
                </button>
                <button className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold hover:bg-muted transition-colors">
                  Details
                </button>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
