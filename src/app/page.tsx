
"use client";

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useReports } from '@/hooks/use-reports';
import { Navbar } from '@/components/Navbar';
import { ReportModal } from '@/components/Report/ReportModal';
import { DiscoverSidebar } from '@/components/Sidebar/DiscoverSidebar';
import { Button } from '@/components/ui/button';
import { Plus, Target, Compass, Loader2, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Dynamic import for Leaflet (No SSR)
const LeafletMap = dynamic(() => import('@/components/Map/LeafletMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-background/50 flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin w-10 h-10 text-primary" />
      <span className="font-headline font-bold text-primary/70 animate-pulse uppercase tracking-widest text-xs">Loading Terrain Data...</span>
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
  const { reports, natureSpots, addReport, loading } = useReports();
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([20.5937, 78.9629]); // India Center
  const { toast } = useToast();

  const handleLocateMe = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
          setMapCenter(coords);
          toast({
            title: "Location Found",
            description: "Map centered on your current position.",
          });
        },
        () => {
          toast({
            title: "Location Error",
            description: "Could not access your location. Using default center.",
            variant: "destructive",
          });
        }
      );
    }
  }, [toast]);

  useEffect(() => {
    handleLocateMe();
  }, [handleLocateMe]);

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
        title: "Contribution Shared!",
        description: "Your report helps the community preserve our local ecosystem.",
      });
    } catch (error) {
      toast({
        title: "System Error",
        description: "We couldn't reach the database. Please try again later.",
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
      
      {/* Background Map View */}
      <div className="absolute inset-0 z-0">
        <LeafletMap 
          reports={reports} 
          natureSpots={natureSpots} 
          center={mapCenter} 
          onMapClick={handleMapClick}
        />
      </div>

      {/* Sidebar Discovery Panel */}
      <DiscoverSidebar 
        natureSpots={natureSpots} 
        reports={reports} 
        isOpen={sidebarOpen} 
      />

      {/* Map Control Overlays */}
      <div className="absolute bottom-8 right-8 z-[1001] flex flex-col gap-3">
        {/* City Selector */}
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
          className="rounded-full h-16 px-8 shadow-2xl gap-3 text-lg font-black bg-primary hover:bg-primary/90 text-white border-2 border-white/30 animate-in slide-in-from-bottom-8 duration-700"
          onClick={handleFloatingAction}
        >
          <Plus className="w-7 h-7 stroke-[3px]" />
          Report Incident
        </Button>
      </div>

      {/* Mini Stats Card */}
      <div className="hidden md:block absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
        <div className="px-6 py-3 bg-white/80 backdrop-blur-lg rounded-full border border-white shadow-xl flex items-center gap-8 pointer-events-auto">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(74,191,38,0.5)]" />
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Active Spots: <span className="text-primary">{natureSpots.length + reports.length}</span></span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-accent shadow-[0_0_8px_rgba(207,221,81,0.5)]" />
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Focus: <span className="text-accent-foreground/70">India</span></span>
          </div>
        </div>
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
