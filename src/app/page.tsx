"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useReports } from '@/hooks/use-reports';
import { Navbar } from '@/components/Navbar';
import { ReportModal } from '@/components/Report/ReportModal';
import { DiscoverSidebar } from '@/components/Sidebar/DiscoverSidebar';
import { Button } from '@/components/ui/button';
import { Plus, Target, Compass, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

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

export default function Home() {
  const { reports, natureSpots, addReport, loading } = useReports();
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number]>([51.505, -0.09]);
  const { toast } = useToast();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        () => {
          console.warn("Geolocation permission denied. Using default center.");
        }
      );
    }
  }, []);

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
    setSelectedLocation({ lat: userLocation[0], lng: userLocation[1] });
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
          center={userLocation} 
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
          onClick={() => {}} 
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

      {/* Mini Stats Card (Mobile Hidden) */}
      <div className="hidden md:block absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
        <div className="px-6 py-3 bg-white/80 backdrop-blur-lg rounded-full border border-white shadow-xl flex items-center gap-8 pointer-events-auto">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(74,191,38,0.5)]" />
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Active Spots: <span className="text-primary">{natureSpots.length + reports.length}</span></span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-accent shadow-[0_0_8px_rgba(207,221,81,0.5)]" />
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Last Report: <span className="text-accent-foreground/70">2m ago</span></span>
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
