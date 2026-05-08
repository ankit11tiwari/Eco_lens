
"use client";

import { BaseSpot, Report } from '@/hooks/use-reports';
import { TreePine, AlertTriangle, MapPin, Search, ChevronRight, Filter, Wind, Droplets } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface DiscoverSidebarProps {
  natureSpots: BaseSpot[];
  reports: Report[];
  isOpen: boolean;
}

export function DiscoverSidebar({ natureSpots, reports, isOpen }: DiscoverSidebarProps) {
  return (
    <div className={cn(
      "absolute top-24 left-8 bottom-8 z-[1001] w-80 bg-background/90 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl overflow-hidden transition-all duration-500 ease-in-out flex flex-col transform",
      isOpen ? "translate-x-0 opacity-100" : "-translate-x-[120%] opacity-0"
    )}>
      <div className="p-6 pb-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline font-extrabold text-2xl tracking-tighter text-primary">Discover</h2>
          <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer">
            <Filter size={12} className="mr-1" /> Filters
          </Badge>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search spots, areas..." 
            className="pl-9 rounded-2xl border-none bg-muted/50 focus-visible:ring-primary/30 h-11"
          />
        </div>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-6 pb-6">
          <section>
            <div className="flex items-center justify-between px-2 mb-3">
              <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <TreePine size={14} className="text-primary" /> Nature Havens
              </h3>
              <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{natureSpots.length}</span>
            </div>
            <div className="space-y-2">
              {natureSpots.map(spot => (
                <button key={spot.id} className="w-full p-3 rounded-2xl bg-white/50 hover:bg-white border border-transparent hover:border-primary/20 text-left transition-all group">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <p className="font-bold text-sm leading-tight group-hover:text-primary transition-colors">{spot.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{spot.description}</p>
                    </div>
                    <ChevronRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between px-2 mb-3">
              <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle size={14} className="text-destructive" /> Community Reports
              </h3>
              <span className="text-[10px] font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">{reports.length}</span>
            </div>
            <div className="space-y-2">
              {reports.map(report => (
                <button key={report.id} className="w-full p-3 rounded-2xl bg-white/50 hover:bg-white border border-transparent hover:border-destructive/20 text-left transition-all group">
                  <div className="flex gap-3">
                    {report.imageUrl && (
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-border">
                        <img src={report.imageUrl} alt="" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm leading-tight truncate group-hover:text-destructive transition-colors">{report.title}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Badge variant="outline" className="text-[9px] px-1.5 h-4 bg-destructive/5 border-destructive/20 text-destructive-foreground/70 uppercase">
                          {report.pollutionType || 'General'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </ScrollArea>

      <div className="p-4 bg-primary/5 border-t border-primary/10">
        <div className="flex items-center gap-3">
          <div className="flex-1 p-2 rounded-2xl bg-white/50 border border-white flex flex-col items-center">
            <Wind size={16} className="text-primary mb-1" />
            <span className="text-[10px] font-black uppercase text-muted-foreground">Air Quality</span>
            <span className="text-xs font-bold text-primary">Good (12)</span>
          </div>
          <div className="flex-1 p-2 rounded-2xl bg-white/50 border border-white flex flex-col items-center">
            <Droplets size={16} className="text-blue-500 mb-1" />
            <span className="text-[10px] font-black uppercase text-muted-foreground">Water Purity</span>
            <span className="text-xs font-bold text-blue-500">Normal</span>
          </div>
        </div>
      </div>
    </div>
  );
}
