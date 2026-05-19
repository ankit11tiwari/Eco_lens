
"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useReports, EnvironmentalCategory, Report, BaseSpot } from '@/hooks/use-reports';
import { ReportModal } from '@/components/Report/ReportModal';
import { 
  Leaf, 
  AlertTriangle, 
  ShieldCheck, 
  Search, 
  Camera, 
  Layers, 
  Target, 
  MapPin,
  X,
  GripVertical
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { fetchAirQuality, AirQualityData } from '@/services/air-quality';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from '@/components/ui/button';

const LeafletMap = dynamic(() => import('@/components/Map/LeafletMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-background flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      <span className="font-headline font-bold text-primary/70 animate-pulse uppercase tracking-widest text-[10px]">Scanning Grid...</span>
    </div>
  )
});

const MAJOR_CITIES = [
  { name: "Delhi", coords: [28.6139, 77.2090] as [number, number] },
  { name: "Mumbai", coords: [19.0760, 72.8777] as [number, number] },
  { name: "Bengaluru", coords: [12.9716, 77.5946] as [number, number] },
  { name: "Hyderabad", coords: [17.3850, 78.4867] as [number, number] },
  { name: "Ahmedabad", coords: [23.0225, 72.5714] as [number, number] },
  { name: "Chennai", coords: [13.0827, 80.2707] as [number, number] },
  { name: "Kolkata", coords: [22.5726, 88.3639] as [number, number] },
  { name: "Kanpur", coords: [26.4499, 80.3319] as [number, number] },
  { name: "Visakhapatnam", coords: [17.6868, 83.2185] as [number, number] },
  { name: "Srinagar", coords: [34.0837, 74.7973] as [number, number] },
  { name: "Patna", coords: [25.5941, 85.1376] as [number, number] },
  { name: "Ludhiana", coords: [30.9010, 75.8573] as [number, number] },
  { name: "Guwahati", coords: [26.1445, 91.7362] as [number, number] },
  { name: "Kochi", coords: [9.9312, 76.2673] as [number, number] },
];

export default function Home() {
  const { reports, natureSpots, addReport } = useReports();
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<EnvironmentalCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpot, setSelectedSpot] = useState<BaseSpot | Report | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([22.5726, 78.4169]);
  const [aqiData, setAqiData] = useState<AirQualityData | null>(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const { toast } = useToast();

  // Movable button state
  const [buttonPos, setButtonPos] = useState({ x: 40, y: 40 });
  const [isDragging, setIsDragging] = useState(false);

  const handleLocateMe = useCallback(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
          setMapCenter(coords);
          toast({ title: "GPS Locked", description: "Displaying quality data for your coordinates." });
        },
        () => {
          toast({ title: "GPS Unavailable", description: "Using default regional coordinates.", variant: "destructive" });
        }
      );
    }
  }, [toast]);

  useEffect(() => {
    const fetchAQI = async () => {
      const data = await fetchAirQuality(mapCenter[0], mapCenter[1]);
      setAqiData(data);
    };
    const timer = setTimeout(fetchAQI, 800);
    return () => clearTimeout(timer);
  }, [mapCenter]);

  const handleMapClick = (lat: number, lng: number) => {
    if (!reportModalOpen) {
      setMapCenter([lat, lng]);
      setReportModalOpen(true);
    }
  };

  const handleSuccess = (data: any) => {
    addReport(data);
    toast({ title: "Incident Logged", description: "Your AI-verified alert is now live on the India map." });
  };

  const allSpots = useMemo(() => [...reports, ...natureSpots], [reports, natureSpots]);
  
  const filteredSpots = useMemo(() => {
    return allSpots.filter(spot => {
      const matchesFilter = activeFilter === 'all' || spot.category === activeFilter;
      const matchesSearch = spot.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            spot.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [allSpots, activeFilter, searchQuery]);

  // Drag logic for the floating button
  const onMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      // Calculate new position based on distance from viewport edges
      const newX = window.innerWidth - e.clientX - 100;
      const newY = window.innerHeight - e.clientY - 40;
      setButtonPos({ 
        x: Math.max(10, Math.min(newX, window.innerWidth - 300)), 
        y: Math.max(10, Math.min(newY, window.innerHeight - 150)) 
      });
    };
    const onMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDragging]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-background font-body text-foreground">
      
      {/* 1. OVERLAY SIDEBAR: ECO EXPLORER */}
      <div className={cn(
        "absolute top-0 left-0 w-[420px] h-full bg-white shadow-2xl flex flex-col z-[1001] border-r border-border/50 transition-transform duration-500 ease-in-out",
        !sidebarVisible && "-translate-x-full"
      )}>
        
        {/* Branding */}
        <div className="p-6 border-b border-border bg-gradient-to-r from-[#1b4332] to-[#2d6a4f] text-white relative">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md">
              <Leaf className="text-green-400 fill-green-400" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight leading-none">EcoLens AI</h1>
              <p className="text-[10px] text-green-200 uppercase font-black tracking-[0.2em] mt-1">Environmental Intelligence</p>
            </div>
          </div>
          <button 
            onClick={() => setSidebarVisible(false)}
            className="absolute top-6 right-6 p-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Dynamic Panel Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-hide">
          
          {/* Domain Filter Buttons */}
          <div>
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest block mb-2">Filter Domains</span>
            <div className="grid grid-cols-4 gap-2">
              {['all', 'air', 'water', 'land'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => { setActiveFilter(filter as any); setSelectedSpot(null); }}
                  className={cn(
                    "py-2 px-3 rounded-xl font-black text-[10px] uppercase transition-all duration-200 border",
                    activeFilter === filter
                      ? 'bg-[#2d6a4f] text-white border-[#2d6a4f] shadow-lg shadow-green-100'
                      : 'bg-muted/30 text-muted-foreground border-transparent hover:border-border'
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Search hotspots or regional issues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-muted/30 border border-transparent rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] transition-all font-bold placeholder:text-muted-foreground/50"
            />
          </div>

          {/* Inspection Card or General Stats */}
          {selectedSpot ? (
            <div className="bg-gradient-to-b from-muted/20 to-white border border-border rounded-2xl p-5 shadow-sm space-y-4 animate-fadeIn relative">
              <button 
                onClick={() => setSelectedSpot(null)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 transition-colors"
              >
                <X size={16} />
              </button>
              <div className="flex justify-between items-start">
                <div>
                  <span className={cn(
                    "inline-block px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider",
                    selectedSpot.category === 'air' ? 'bg-amber-100 text-amber-800' :
                    selectedSpot.category === 'water' ? 'bg-blue-100 text-blue-800' : 
                    selectedSpot.category === 'nature' ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-100 text-orange-800'
                  )}>
                    {selectedSpot.category} domain
                  </span>
                  <h3 className="text-lg font-black text-foreground mt-2">{selectedSpot.title}</h3>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Live Index</p>
                  <p className={cn(
                    "text-xl font-black",
                    selectedSpot.status === 'safe' ? "text-emerald-600" : "text-destructive"
                  )}>{selectedSpot.aqi || (selectedSpot.status === 'safe' ? 'Good' : 'Poor')}</p>
                </div>
              </div>

              <div className="border-t border-dashed border-border pt-3">
                <span className={cn(
                  "text-[10px] font-black flex items-center gap-1 uppercase tracking-widest",
                  selectedSpot.status === 'safe' ? 'text-emerald-600' : 'text-rose-500'
                )}>
                  {selectedSpot.status === 'safe' ? <ShieldCheck size={14} /> : <AlertTriangle size={14} />} 
                  {selectedSpot.status === 'safe' ? 'Pristine Baseline' : 'Hotspot Analysis'}
                </span>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed font-medium">{selectedSpot.description}</p>
              </div>

              {selectedSpot.remediationSuggestion && (
                <div className="bg-[#2d6a4f]/5 border border-[#2d6a4f]/10 rounded-xl p-3 flex items-start gap-2.5">
                  <ShieldCheck className="text-[#2d6a4f] shrink-0 mt-0.5" size={18} />
                  <div>
                    <p className="text-[10px] font-black text-[#1b4332] uppercase tracking-wider">AI Remediation Plan</p>
                    <p className="text-xs text-muted-foreground mt-0.5 font-bold leading-tight">{selectedSpot.remediationSuggestion}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Local AI Intelligence Panel */}
              <div className="bg-[#2d6a4f]/5 border border-[#2d6a4f]/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Local Grid Intelligence</span>
                  {aqiData ? (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/50 border border-white/80 shadow-sm">
                      <div className={cn("w-1.5 h-1.5 rounded-full", aqiData.aqi < 100 ? "bg-emerald-500" : "bg-rose-500")} />
                      <span className="text-[9px] font-black uppercase text-foreground">{aqiData.status}</span>
                    </div>
                  ) : (
                    <div className="w-4 h-4 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                  )}
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-4xl font-black text-[#1b4332] leading-none">{aqiData?.aqi || '--'}</p>
                    <p className="text-[10px] font-black text-[#1b4332]/60 uppercase tracking-widest mt-1">Live AQI Index</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[9px] font-black text-muted-foreground uppercase">PM2.5: <span className="text-[#1b4332]">{aqiData?.pm25 || '--'}</span></p>
                    <p className="text-[9px] font-black text-muted-foreground uppercase">NO2: <span className="text-[#1b4332]">{aqiData?.no2 || '--'}</span></p>
                  </div>
                </div>
              </div>

              {/* Safe Havens Section */}
              <div className="space-y-3">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck size={14} className="text-emerald-600" /> Regional Safe Havens
                </span>
                <div className="space-y-2">
                  {natureSpots.slice(0, 3).map(haven => (
                    <div 
                      key={haven.id} 
                      onClick={() => { 
                        setMapCenter([haven.lat, haven.lng]); 
                        setSelectedSpot(haven);
                      }}
                      className="p-3 border border-border/50 rounded-xl bg-muted/20 hover:bg-muted/40 cursor-pointer transition-all border-l-4 border-l-emerald-500"
                    >
                      <h4 className="text-xs font-black text-foreground uppercase">{haven.title}</h4>
                      <p className="text-[10px] text-muted-foreground mt-1 line-clamp-1 font-bold">{haven.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* National Overview Panel */}
              <div className="bg-muted/30 border border-border rounded-2xl p-4 space-y-4">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">National Grid Overview</span>
                  <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase">Status: Live</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-border/50 text-center shadow-sm">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-tighter">Safe Zones %</p>
                    <p className="text-2xl font-black text-emerald-600 mt-0.5">64%</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-border/50 text-center shadow-sm">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-tighter">Alerts Active</p>
                    <p className="text-2xl font-black text-rose-600 mt-0.5">{reports.length}</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Counter Summary Bar */}
        <div className="p-4 border-t border-border bg-muted/30 flex justify-around text-[10px] font-black text-muted-foreground uppercase tracking-widest">
          <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div> Safe: {natureSpots.length}</span>
          <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-rose-500 rounded-full"></div> Hotspots: {reports.length}</span>
        </div>
      </div>

      {/* Sidebar Toggle (when hidden) */}
      {!sidebarVisible && (
        <button 
          onClick={() => setSidebarVisible(true)}
          className="fixed top-6 left-6 z-[1002] bg-[#2d6a4f] text-white p-3 rounded-2xl shadow-xl hover:scale-105 transition-all"
        >
          <Leaf size={20} />
        </button>
      )}

      {/* 2. FULL SCREEN MAP INFRASTRUCTURE */}
      <div className="w-full h-full relative">
        
        {/* Floating Top Header Bar */}
        <div className="absolute top-6 left-6 right-6 z-[1000] flex items-center justify-between pointer-events-none">
          <div className="bg-white/90 backdrop-blur-md py-2.5 px-5 rounded-2xl shadow-xl border border-white/50 flex items-center gap-6 pointer-events-auto ml-auto md:ml-0">
            <div className="flex items-center gap-3">
              <Layers size={18} className="text-primary animate-pulse" />
              <div className="h-4 w-px bg-border/50" />
              <span className="text-[10px] font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                Dynamic Grid Overlays Active
              </span>
            </div>
          </div>

          <div className="flex gap-2 pointer-events-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" className="rounded-2xl h-11 px-4 bg-white/90 backdrop-blur-md shadow-xl border border-white/50 gap-2 font-black text-[10px] uppercase">
                  <MapPin size={16} className="text-primary" />
                  Audit Region
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 backdrop-blur-xl bg-white/90 border-white/40 max-h-64 overflow-y-auto">
                {MAJOR_CITIES.map((city) => (
                  <DropdownMenuItem 
                    key={city.name} 
                    onClick={() => setMapCenter(city.coords)}
                    className="rounded-xl font-bold text-muted-foreground hover:text-primary transition-colors cursor-pointer text-[10px] uppercase"
                  >
                    {city.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button 
              variant="secondary" 
              size="icon" 
              className="w-11 h-11 rounded-2xl shadow-xl border border-white/50 bg-white/90 backdrop-blur-md hover:scale-105 transition-transform"
              onClick={handleLocateMe}
            >
              <Target size={18} className="text-primary" />
            </Button>
          </div>
        </div>

        {/* Leaflet Map Engine */}
        <LeafletMap 
          reports={reports} 
          natureSpots={natureSpots} 
          center={mapCenter} 
          onMapClick={handleMapClick}
          filter={activeFilter}
          onSelectSpot={setSelectedSpot}
        />

        {/* Movable Core Primary Call To Action Button (Log Pollution) */}
        <div 
          style={{ 
            position: 'absolute', 
            bottom: buttonPos.y, 
            right: buttonPos.x,
            zIndex: 1000
          }}
          className="flex items-center group pointer-events-auto"
        >
          {/* Mobility Handle */}
          <button 
            onMouseDown={onMouseDown}
            className="p-2 bg-white/80 backdrop-blur-md border border-white/50 rounded-l-3xl shadow-2xl cursor-grab active:cursor-grabbing text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
          >
            <GripVertical size={20} />
          </button>
          
          <button 
            onClick={() => setReportModalOpen(true)}
            className="bg-[#2d6a4f] hover:bg-[#1b4332] text-white font-black px-8 py-5 rounded-r-3xl rounded-tl-3xl shadow-2xl flex items-center gap-3 transition-all active:scale-95 border-2 border-white/20 uppercase text-sm tracking-widest"
          >
            <Camera size={24} className="fill-white/10 group-hover:rotate-12 transition-transform" />
            <span>Log Pollution Alert</span>
          </button>
        </div>
      </div>

      <ReportModal 
        open={reportModalOpen} 
        onOpenChange={setReportModalOpen} 
        lat={mapCenter[0]} 
        lng={mapCenter[1]}
        onSuccess={handleSuccess}
      />
    </main>
  );
}
