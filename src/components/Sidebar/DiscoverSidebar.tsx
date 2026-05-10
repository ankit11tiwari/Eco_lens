
"use client";

import { BaseSpot, Report, EnvironmentalCategory } from '@/hooks/use-reports';
import { TreePine, AlertTriangle, Search, Wind, Droplets, Mountain, CheckCircle2, Info } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { AirQualityData } from '@/services/air-quality';

interface DiscoverSidebarProps {
  natureSpots: BaseSpot[];
  reports: Report[];
  isOpen: boolean;
  activeFilter: string;
  onFilterChange: (filter: EnvironmentalCategory | 'all') => void;
  aqiData: AirQualityData | null;
}

export function DiscoverSidebar({ natureSpots, reports, isOpen, activeFilter, onFilterChange, aqiData }: DiscoverSidebarProps) {
  const allSpots = [...natureSpots, ...reports];
  const safeCount = allSpots.filter(s => s.status === 'safe').length;
  const pollutedCount = allSpots.filter(s => s.status === 'polluted').length;

  return (
    <div className={cn(
      "absolute top-24 left-8 bottom-8 z-[1001] w-80 bg-background/90 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl overflow-hidden transition-all duration-500 ease-in-out flex flex-col transform",
      isOpen ? "translate-x-0 opacity-100" : "-translate-x-[120%] opacity-0"
    )}>
      <div className="p-6 pb-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline font-extrabold text-2xl tracking-tighter text-primary">Eco Explorer</h2>
          <Badge variant="secondary" className="bg-primary/10 text-primary uppercase text-[10px] font-black">
            India Status
          </Badge>
        </div>

        {/* Real-time AQI Panel */}
        <div className="p-4 rounded-2xl bg-white/50 border border-white shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Local Air Quality</span>
            {aqiData && (
              <Badge className={cn(
                "uppercase text-[9px] font-black",
                aqiData.aqi < 50 ? "bg-green-500" : aqiData.aqi < 100 ? "bg-yellow-500" : "bg-red-500"
              )}>
                {aqiData.status}
              </Badge>
            )}
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-4xl font-black text-foreground">{aqiData?.aqi || '--'}</p>
              <p className="text-[10px] font-bold text-muted-foreground">AQI Index</p>
            </div>
            <div className="text-right space-y-0.5">
              <p className="text-[10px] font-bold text-muted-foreground">PM2.5: <span className="text-foreground">{aqiData?.pm25 || '--'}</span></p>
              <p className="text-[10px] font-bold text-muted-foreground">NO2: <span className="text-foreground">{aqiData?.no2 || '--'}</span></p>
            </div>
          </div>
        </div>
        
        {/* Environmental Type Filters */}
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'all', icon: CheckCircle2, label: 'All' },
            { id: 'air', icon: Wind, label: 'Air' },
            { id: 'water', icon: Droplets, label: 'Water' },
            { id: 'land', icon: Mountain, label: 'Land' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => onFilterChange(f.id as any)}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-xl transition-all border",
                activeFilter === f.id 
                  ? "bg-primary text-white border-primary shadow-lg" 
                  : "bg-white/50 border-transparent hover:border-primary/20 text-muted-foreground"
              )}
            >
              <f.icon size={16} />
              <span className="text-[9px] font-bold uppercase">{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-6 pb-6">
          <section>
            <div className="flex items-center justify-between px-2 mb-3">
              <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" /> Safe Havens
              </h3>
              <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{safeCount}</span>
            </div>
            <div className="space-y-2">
              {allSpots.filter(s => s.status === 'safe' && (activeFilter === 'all' || s.category === activeFilter)).map(spot => (
                <button key={spot.id} className="w-full p-3 rounded-2xl bg-white/50 hover:bg-white border border-transparent hover:border-primary/20 text-left transition-all group">
                  <p className="font-bold text-sm leading-tight group-hover:text-primary">{spot.title}</p>
                  <p className="text-[10px] text-muted-foreground line-clamp-1 mt-1">{spot.description}</p>
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between px-2 mb-3">
              <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-destructive" /> Polluted Zones
              </h3>
              <span className="text-[10px] font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">{pollutedCount}</span>
            </div>
            <div className="space-y-2">
              {allSpots.filter(s => s.status === 'polluted' && (activeFilter === 'all' || s.category === activeFilter)).map(spot => (
                <button key={spot.id} className="w-full p-3 rounded-2xl bg-white/50 hover:bg-white border border-transparent hover:border-destructive/20 text-left transition-all group">
                  <div className="flex justify-between items-start">
                    <p className="font-bold text-sm leading-tight group-hover:text-destructive">{spot.title}</p>
                    <AlertTriangle size={12} className="text-destructive" />
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-1 mt-1">{spot.description}</p>
                  {spot.severity && (
                    <Badge variant="outline" className="mt-2 text-[8px] font-black uppercase border-destructive/30 text-destructive h-5">
                      {spot.severity} Severity
                    </Badge>
                  )}
                </button>
              ))}
            </div>
          </section>
        </div>
      </ScrollArea>

      <div className="p-4 bg-primary/5 border-t border-primary/10 flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[9px] font-black uppercase text-muted-foreground">National Overview</span>
          <span className="text-[9px] font-black uppercase text-primary flex items-center gap-1"><Info size={10} /> Live Data</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 p-2 rounded-2xl bg-white/50 border border-white flex flex-col items-center">
            <span className="text-[9px] font-black uppercase text-muted-foreground">Safe %</span>
            <span className="text-xs font-bold text-primary">64%</span>
          </div>
          <div className="flex-1 p-2 rounded-2xl bg-white/50 border border-white flex flex-col items-center">
            <span className="text-[9px] font-black uppercase text-muted-foreground">Alerts</span>
            <span className="text-xs font-bold text-destructive">{pollutedCount} active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
