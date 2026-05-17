
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { analyzePollutionImage, type PollutionImageAnalysisOutput } from '@/ai/flows/pollution-image-analysis';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { storage } from '@/services/firebase';
import { Camera, Loader2, Sparkles, Send, Wind, Droplets, Mountain, AlertCircle, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { EnvironmentalCategory } from '@/hooks/use-reports';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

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
  const [aiResult, setAiResult] = useState<PollutionImageAnalysisOutput | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await convertToBase64(file);
        setPhoto(base64);
        handleAnalyze(base64);
      } catch (error) {
        toast({ title: "Image Processing Error", variant: "destructive" });
      }
    }
  };

  const handleAnalyze = async (dataUri: string) => {
    setAnalyzing(true);
    try {
      const result = await analyzePollutionImage({ photoDataUri: dataUri });
      setAiResult(result);
      setDescription(result.summary);
      setTitle(`${result.pollutionType.toUpperCase()} ALERT`);
      setCategory(result.pollutionType as EnvironmentalCategory);
    } catch (error) {
      toast({ title: "AI Analysis Failed", variant: "destructive" });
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
        pollutionType: aiResult?.pollutionType || 'Unknown',
        severity: aiResult?.severity || 'Medium',
        remediationSuggestion: aiResult?.remediation || '',
        detectedMaterials: aiResult?.detectedMaterials || [],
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
      toast({ title: "Submission Failed", variant: "destructive" });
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
      <DialogContent className="sm:max-w-md rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl font-black text-primary">Log Environmental Incident</DialogTitle>
          <DialogDescription className="text-xs uppercase font-bold tracking-widest text-muted-foreground">
            AI-Verified Citizen Ground Intelligence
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
              <span className="text-sm font-bold text-primary">Upload Incident Photo</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative aspect-video rounded-2xl overflow-hidden border border-border bg-muted">
                <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                {analyzing && (
                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                    <Loader2 className="animate-spin mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Gemini 1.5 Flash Scanning...</span>
                  </div>
                )}
              </div>

              {aiResult && (
                <div className="p-4 bg-secondary/10 rounded-2xl border border-secondary/30 space-y-3 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-secondary" />
                      <span className="text-[10px] font-black uppercase text-secondary-foreground/70">AI Diagnostics</span>
                    </div>
                    <Badge variant={aiResult.severity === 'Severe' || aiResult.severity === 'High' ? 'destructive' : 'secondary'} className="uppercase text-[9px] font-black">
                      {aiResult.severity} Severity
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-sm font-bold leading-tight capitalize">{aiResult.pollutionType} Analysis</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed italic">"{aiResult.summary}"</p>
                  </div>

                  {aiResult.detectedMaterials && aiResult.detectedMaterials.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {aiResult.detectedMaterials.map((mat, i) => (
                        <Badge key={i} variant="outline" className="text-[8px] font-bold border-secondary/30 bg-white/50">
                          <Package className="w-2 h-2 mr-1" /> {mat}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-secondary/20">
                    <p className="text-[9px] font-black uppercase text-secondary-foreground/50 mb-1">AI Remediation Plan</p>
                    <div className="flex items-start gap-2 p-2 bg-white/50 rounded-xl">
                      <AlertCircle className="w-3 h-3 text-secondary mt-0.5" />
                      <p className="text-[10px] font-bold leading-tight">{aiResult.remediation}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Domain</Label>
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

              <div className="space-y-2">
                <Label htmlFor="title" className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Incident Label</Label>
                <Input 
                  id="title" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="E.g., Surface Oil in River" 
                  className="rounded-xl border-muted h-11 font-bold"
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="sm:justify-between gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading} className="rounded-xl font-bold">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!photo || loading || analyzing}
            className="gap-2 rounded-xl font-black bg-primary hover:bg-primary/90 min-w-[120px]"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Log Alert
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
