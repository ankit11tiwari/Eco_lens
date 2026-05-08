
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
import { Camera, Loader2, Sparkles, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
      setTitle(`Pollution: ${result.typeOfPollution}`);
    } catch (error) {
      console.error("AI Analysis failed:", error);
      toast({ title: "Analysis Failed", variant: "destructive" });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!photo || !lat || !lng) return;
    setLoading(true);
    try {
      // 1. Upload to storage
      const storageRef = ref(storage, `reports/${Date.now()}.jpg`);
      await uploadString(storageRef, photo, 'data_url');
      const imageUrl = await getDownloadURL(storageRef);

      // 2. Pass back to parent for Firestore
      onSuccess({
        title,
        description,
        pollutionType: aiResult?.type || 'unknown',
        imageUrl,
        lat,
        lng,
        type: 'pollution'
      });
      
      onOpenChange(false);
      reset();
    } catch (error) {
      console.error("Submission failed:", error);
      toast({ title: "Submission failed. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPhoto(null);
    setAiResult(null);
    setTitle('');
    setDescription('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Report Pollution</DialogTitle>
          <DialogDescription>
            Help keep our nature spots clean. Upload a photo and let AI help with the report.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {!photo ? (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-primary/30 rounded-lg p-12 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Camera className="w-12 h-12 text-primary mb-2" />
              <span className="text-sm font-medium text-primary">Capture or Upload Photo</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative aspect-video rounded-lg overflow-hidden border border-border">
                <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                {analyzing && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white">
                    <Loader2 className="animate-spin mr-2" />
                    <span>AI Analyzing...</span>
                  </div>
                )}
              </div>

              {aiResult && (
                <div className="p-3 bg-secondary/20 rounded-lg border border-secondary flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase text-secondary-foreground/70">AI Suggested Classification</p>
                    <p className="text-sm font-semibold">{aiResult.type}</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Incident Title</Label>
                <Input 
                  id="title" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="E.g., Large plastic waste pile" 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea 
                  id="desc" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Describe the situation..." 
                  className="min-h-[100px]"
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="sm:justify-between">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!photo || loading || analyzing}
            className="gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Submit Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
