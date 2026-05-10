
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { analyzePollutionImage } from '@/ai/flows/pollution-image-analysis';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { storage } from '@/services/firebase';
import { Camera, Loader2, Sparkles, Send, Wind, Droplets, Mountain } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { EnvironmentalCategory } from '@/hooks/use-reports';
import { cn } from '@/lib/utils';

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lat: number | null;
  lng: number | null;
  onSuccess: (data: any) => void;
}

export function ReportModal({ open, onOpenChange, lat, lng, onSuccess }: ReportModalProps) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [category, setCategory] = useState<EnvironmentalCategory>('air');
  const [aiResult, setAiResult] = useState<{ type: string; desc: string } | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
        handleAnalyze(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async (dataUri: string) => {
    setAnalyzing(true);
    try {
      const result = await analyzePollutionImage({ photoDataUri: dataUri });
      setAiResult({ type: result.typeOfPollution, desc: result.description });
      setDescription(result.description);
      setTitle(`${result.typeOfPollution.toUpperCase()} DETECTED`);
      
      // Attempt to auto-categorize
      const type = result.typeOfPollution.toLowerCase();
      if (type.includes('air') || type.includes('smoke')) setCategory('air');
      else if (type.includes('water') || type.includes('river') || type.includes('lake')) setCategory('water');
      else setCategory('land');
      
    } catch (error) {
      toast({ title: "Analysis Failed", variant: "destructive" });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!photo || !lat || !lng) return;
    setLoading(true);
    try {
      const storageRef = ref(storage, `reports/${Date.now()}.jpg`);
      await uploadString(storageRef, photo, 'data_url');
      const imageUrl = await getDownloadURL(storageRef);

      onSuccess({
        title,
        description,
        pollutionType: aiResult?.type || 'unknown',
        imageUrl,
        lat,
        lng,
        type: 'pollution',
        category,
        status: 'polluted'
      });
      
      onOpenChange(false);
      reset();
    } catch (error) {
      toast({ title: "Log Failed. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPhoto(null);
    setAiResult(null);
    setTitle('');
    setDescription('');
    setCategory('air');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl font-black text-primary">Log Environmental Incident</DialogTitle>
          <DialogDescription className="text-xs uppercase font-bold tracking-widest text-muted-foreground">
            Citizen data for India's environmental status report
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {!photo ? (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-primary/30 rounded-3xl p-12 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Camera className="w-12 h-12 text-primary mb-2" />
              <span className="text-sm font-bold text-primary">Scan Incident Photo</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative aspect-video rounded-2xl overflow-hidden border border-border bg-muted">
                <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                {analyzing && (
                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                    <Loader2 className="animate-spin mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-widest">AI Categorizing Status...</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Select Domain</Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'air', icon: Wind, label: 'Air' },
                    { id: 'water', icon: Droplets, label: 'Water' },
                    { id: 'land', icon: Mountain, label: 'Land' }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id as any)}
                      className={cn(
                        "flex items-center justify-center gap-2 py-2 rounded-xl border text-[10px] font-black uppercase transition-all",
                        category === cat.id ? "bg-primary text-white border-primary shadow-md" : "bg-muted/50 border-transparent text-muted-foreground"
                      )}
                    >
                      <cat.icon size={14} />
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {aiResult && (
                <div className="p-3 bg-secondary/20 rounded-2xl border border-secondary flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                  <Sparkles className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-secondary-foreground/70">AI Auto-Detection</p>
                    <p className="text-xs font-bold leading-tight">{aiResult.desc}</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title" className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Status Title</Label>
                <Input 
                  id="title" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="E.g., Ganga Water Contamination" 
                  className="rounded-xl border-muted"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc" className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Detailed Observation</Label>
                <Textarea 
                  id="desc" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Describe environmental indicators..." 
                  className="min-h-[80px] rounded-xl border-muted"
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="sm:justify-between gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading} className="rounded-xl font-bold">
            Discard
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!photo || loading || analyzing}
            className="gap-2 rounded-xl font-black bg-primary hover:bg-primary/90"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Log Status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
