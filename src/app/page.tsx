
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

// Properly load the map component dynamically with SSR disabled
const LeafletMap = dynamic(() => import('@/components/Map/LeafletMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-background/50 flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin w-10 h-10 text-primary" />
      <span className="font-headline font-bold text-primary/70 animate-pulse uppercase tracking-widest text-xs">EcoLens Scanning...</span>
    </div>
  )
});

const INDIAN_CITIES = [
  { name: "Delhi", coords: [28.6139, 77.2090] as [number, number] },
  { name: "Mumbai", coords: [19.0760, 72.8777] as [number, number] },
  { name: "Bangalore", coords: [12.9716, 77.5946] as [number, number] },
  { name: "Chennai", coords: [13.0827, 80.2707] as [number, number] },
  { name: "Kolkata", coords: [22.5726, 88.3639] as [number, number] },
  { name: "Hyderabad", coords: [17.3850, 78.4867] as [number, number] },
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
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
          setMapCenter(coords);
          toast({
            title: "Scanner Synced",
            description: "Live view adjusted to your current coordinates.",
          });
        },
        () => {
          toast({
            title: "Sync Error",
            description: "GPS signal lost. Reverting to regional center.",
            variant: "destructive",
          });
        }
      );
    }
  }, [toast]);

  useEffect(() => {
    handleLocateMe();
  }, [handleLocateMe]);

  // Fetch AQI for current map center
  useEffect(() => {
    const fetchAQI = async () => {
      try {
        const data = await fetchAirQuality(mapCenter[0], mapCenter[1]);
        setAqiData(data);
      } catch (err) {
        // Errors are handled inside the service, but we catch unhandled ones here
        setAqiData({ aqi: 0, pm25: 0, no2: 0, status: 'N/A' });
      }
    };
    const timer = setTimeout(fetchAQI, 1000); // Debounce map moves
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
      await addReport(data);
      toast({
        title: "Zone Reported",
        description: "Your data has been sent for environmental verification.",
      });
    } catch (error) {
      toast({
        title: "Broadcast Failed",
        variant: "destructive"
      });
    }
  };

  const handleFloatingAction = () => {
    setSelectedLocation({ lat: mapCenter[0], lng: mapCenter[1] });
    setReportModalOpen(true);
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
          <DropdownMenuContent align="end" className="w-48 rounded-2xl p-2 backdrop-blur-xl bg-white/90 border-white/40">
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
          onClick={handleFloatingAction}
        >
          <Plus className="w-7 h-7 stroke-[3px]" />
          Log Pollution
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
