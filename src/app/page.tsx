
"use client";

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useReports, EnvironmentalCategory } from '@/hooks/use-reports';
import { Navbar } from '@/components/Navbar';
import { ReportModal } from '@/components/Report/ReportModal';
import { DiscoverSidebar } from '@/components/Sidebar/DiscoverSidebar';
import { Button } from '@/components/ui/button';
import { Plus, Target, Compass, Loader2, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { fetchAirQuality, AirQualityData } from '@/services/air-quality';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Load map with SSR disabled to prevent hydration errors
const LeafletMap = dynamic(() => import('@/components/Map/LeafletMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-background flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      <span className="font-headline font-bold text-primary/70 animate-pulse uppercase tracking-widest text-[10px]">Scanning Satellite India...</span>
    </div>
  )
});

const INDIAN_CITIES = [
  { name: "Delhi", coords: [28.6139, 77.2090] as [number, number] },
  { name: "Mumbai", coords: [19.0760, 72.8777] as [number, number] },
  { name: "Bengaluru", coords: [12.9716, 77.5946] as [number, number] },
  { name: "Chennai", coords: [13.0827, 80.2707] as [number, number] },
  { name: "Kolkata", coords: [22.5726, 88.3639] as [number, number] },
  { name: "Hyderabad", coords: [17.3850, 78.4867] as [number, number] },
  { name: "Ahmedabad", coords: [23.0225, 72.5714] as [number, number] },
  { name: "Kanpur", coords: [26.4499, 80.3319] as [number, number] },
  { name: "Visakhapatnam", coords: [17.6868, 83.2185] as [number, number] },
  { name: "Gurugram", coords: [28.4595, 77.0266] as [number, number] },
  { name: "Patna", coords: [25.5941, 85.1376] as [number, number] },
  { name: "Indore", coords: [22.7196, 75.8577] as [number, number] },
  { name: "Guwahati", coords: [26.1445, 91.7362] as [number, number] },
  { name: "Shimla", coords: [31.1048, 77.1734] as [number, number] },
  { name: "Kochi", coords: [9.9312, 76.2673] as [number, number] },
  { name: "Srinagar", coords: [34.0837, 74.7973] as [number, number] },
];

export default function Home() {
  const { reports, natureSpots, addReport } = useReports();
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeFilter, setActiveFilter] = useState<EnvironmentalCategory | 'all'>('all');
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([20.5937, 78.9629]);
  const [aqiData, setAqiData] = useState<AirQualityData | null>(null);
  const { toast } = useToast();

  const handleLocateMe = useCallback(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
          setMapCenter(coords);
          toast({
            title: "GPS Locked",
            description: "Displaying quality data for your coordinates.",
          });
        },
        () => {
          toast({
            title: "GPS Unavailable",
            description: "Using default regional coordinates.",
            variant: "destructive",
          });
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
      setSelectedLocation({ lat, lng });
      setReportModalOpen(true);
    }
  };

  const handleSuccess = async (data: any) => {
    try {
      addReport(data);
      toast({
        title: "Report Authenticated",
        description: "Your incident is now live on the India quality map.",
      });
    } catch (error) {
      toast({ title: "Database Sync Error", variant: "destructive" });
    }
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-background">
      <Navbar />
      
      <div className="absolute inset-0 z-0">
        <LeafletMap 
          reports={reports} 
          natureSpots={natureSpots} 
          center={mapCenter} 
          onMapClick={handleMapClick}
          filter={activeFilter}
        />
      </div>

      <DiscoverSidebar 
        natureSpots={natureSpots} 
        reports={reports} 
        isOpen={sidebarOpen}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        aqiData={aqiData}
      />

      <div className="absolute bottom-8 right-8 z-[1001] flex flex-col gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="secondary" 
              size="icon" 
              className="w-14 h-14 rounded-full shadow-2xl border border-white/40 bg-white/80 backdrop-blur-md hover:scale-110 transition-transform"
            >
              <MapPin className="w-7 h-7 text-primary" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 backdrop-blur-xl bg-white/90 border-white/40 max-h-64 overflow-y-auto">
            {INDIAN_CITIES.map((city) => (
              <DropdownMenuItem 
                key={city.name} 
                onClick={() => setMapCenter(city.coords)}
                className="rounded-xl font-bold text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                {city.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button 
          variant="secondary" 
          size="icon" 
          className={cn(
            "w-14 h-14 rounded-full shadow-2xl border border-white/40 backdrop-blur-md transition-all",
            sidebarOpen ? "bg-primary text-white" : "bg-white/80 text-primary"
          )}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <Compass className={cn("w-7 h-7 transition-transform duration-500", sidebarOpen && "rotate-180")} />
        </Button>

        <Button 
          variant="secondary" 
          size="icon" 
          className="w-14 h-14 rounded-full shadow-2xl border border-white/40 bg-white/80 backdrop-blur-md hover:scale-110 transition-transform"
          onClick={handleLocateMe} 
        >
          <Target className="w-7 h-7 text-primary" />
        </Button>
        
        <Button 
          size="lg" 
          className="rounded-full h-16 px-8 shadow-2xl gap-3 text-lg font-black bg-primary hover:bg-primary/90 text-white border-2 border-white/30"
          onClick={() => {
            setSelectedLocation({ lat: mapCenter[0], lng: mapCenter[1] });
            setReportModalOpen(true);
          }}
        >
          <Plus className="w-7 h-7 stroke-[3px]" />
          Log Incident
        </Button>
      </div>

      <ReportModal 
        open={reportModalOpen} 
        onOpenChange={setReportModalOpen} 
        lat={selectedLocation?.lat ?? null} 
        lng={selectedLocation?.lng ?? null}
        onSuccess={handleSuccess}
      />
    </main>
  );
}
