
"use client";

import { Leaf, Map as MapIcon, Globe, Info, Users, Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Navbar() {
  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-[1001] w-[95%] max-w-6xl px-6 py-3 bg-white/70 backdrop-blur-2xl border border-white/40 rounded-3xl shadow-2xl flex items-center justify-between transition-all hover:bg-white/80">
      <div className="flex items-center gap-3 group cursor-pointer">
        <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 rotate-3 group-hover:rotate-0 transition-transform duration-500">
          <Leaf size={22} fill="currentColor" className="animate-pulse" />
        </div>
        <div>
          <h1 className="font-headline font-black text-2xl tracking-tighter text-primary leading-none">Green Map</h1>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] leading-none mt-1">Civic Environmental Intelligence</p>
        </div>
      </div>
      
      <div className="hidden lg:flex items-center gap-2 px-2 py-1 bg-muted/30 rounded-2xl">
        <Button variant="ghost" size="sm" className="rounded-xl gap-2 h-9 px-4 font-bold bg-white shadow-sm hover:bg-white">
          <MapIcon size={16} className="text-primary" />
          <span>Explorer</span>
        </Button>
        <Button variant="ghost" size="sm" className="rounded-xl gap-2 h-9 px-4 font-bold text-muted-foreground hover:bg-white/50">
          <Globe size={16} />
          <span>Hotspots</span>
        </Button>
        <Button variant="ghost" size="sm" className="rounded-xl gap-2 h-9 px-4 font-bold text-muted-foreground hover:bg-white/50">
          <Users size={16} />
          <span>Community</span>
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="rounded-full w-10 h-10 text-muted-foreground relative">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-white" />
        </Button>
        <div className="h-8 w-px bg-border/50 mx-1 hidden sm:block" />
        <Button variant="default" size="sm" className="rounded-2xl h-10 px-6 font-black bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95">
          Join Initiative
        </Button>
      </div>
    </nav>
  );
}
