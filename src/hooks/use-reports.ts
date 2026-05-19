
"use client";

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '@/services/firebase';

export type EnvironmentalCategory = 'air' | 'water' | 'land' | 'nature';
export type EnvironmentalStatus = 'safe' | 'polluted';

export interface BaseSpot {
  id: string;
  lat: number;
  lng: number;
  type: 'pollution' | 'nature';
  category: EnvironmentalCategory;
  status: EnvironmentalStatus;
  title: string;
  description: string;
  severity?: 'Low' | 'Medium' | 'High' | 'Severe';
  remediationSuggestion?: string;
  imageUrl?: string;
  pollutionType?: string;
  aqi?: number;
}

export interface Report extends BaseSpot {
  type: 'pollution';
  createdAt?: any;
}

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [natureSpots, setNatureSpots] = useState<BaseSpot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsubscribeReports = onSnapshot(q, (snapshot) => {
      const userReportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      
      // RESEARCH DATA: Representative Baseline for India (Societies, Towns, Villages)
      const researchData: Report[] = [
        { id: 'res-gurugram', lat: 28.4595, lng: 77.0266, type: 'pollution', category: 'air', status: 'polluted', title: 'DLF Phase 3, Gurugram', description: 'Urban Society: High construction dust and heavy plastic waste accumulation.', severity: 'High', aqi: 380, pollutionType: 'Dust/Plastic', remediationSuggestion: 'Strict construction waste management and gated-community recycling.' },
        { id: 'res-jharia', lat: 23.7437, lng: 86.4111, type: 'pollution', category: 'air', status: 'polluted', title: 'Jharia, Jharkhand', description: 'Mining Town: Critical coal fires and airborne particulate matter.', severity: 'Severe', aqi: 420, pollutionType: 'Coal Dust', remediationSuggestion: 'Extinguishing underground coal fires and dust suppression.' },
        { id: 'res-alang', lat: 21.4116, lng: 72.1154, type: 'pollution', category: 'water', status: 'polluted', title: 'Alang, Gujarat', description: 'Industrial Coast: Heavy metals and oil spill leakage from ship-breaking.', severity: 'High', aqi: 180, pollutionType: 'Heavy Metals', remediationSuggestion: 'Bermuda-style containment for hazardous scrap.' },
        { id: 'res-vapi', lat: 20.3708, lng: 72.9106, type: 'pollution', category: 'land', status: 'polluted', title: 'Vapi Industrial Estate', description: 'Industrial Town: High chemical discharge and hazardous industrial slag.', severity: 'Severe', aqi: 210, pollutionType: 'Chemical Slag', remediationSuggestion: 'Zero Liquid Discharge (ZLD) enforcement.' },
        { id: 'res-mahadevapura', lat: 12.9922, lng: 77.6851, type: 'pollution', category: 'water', status: 'polluted', title: 'Mahadevapura, Bengaluru', description: 'Tech Society: Varthur lake frothing due to sewage and e-waste.', severity: 'High', aqi: 145, pollutionType: 'E-waste/Sewage', remediationSuggestion: 'Decentralized STP and formalized e-waste collection.' },
        { id: 'res-kanpur', lat: 26.4499, lng: 80.3319, type: 'pollution', category: 'water', status: 'polluted', title: 'Jajmau, Kanpur', description: 'Industrial Area: High Chromium levels in the Ganga from tanneries.', severity: 'High', aqi: 210, pollutionType: 'Chromium', remediationSuggestion: 'Centralized Effluent Treatment Plant (CETP) upgrade.' },
        { id: 'res-sukinda', lat: 21.0305, lng: 85.8354, type: 'pollution', category: 'land', status: 'polluted', title: 'Sukinda Valley, Odisha', description: 'Mining Zone: Hexavalent chromium in local groundwater and soil.', severity: 'Severe', aqi: 190, pollutionType: 'Chromium VI', remediationSuggestion: 'Remediation of mine overburden piles.' },
        { id: 'res-patna', lat: 25.5941, lng: 85.1376, type: 'pollution', category: 'water', status: 'polluted', title: 'Patna Ghats', description: 'Urban Town: Arsenic contamination and massive plastic clogging.', severity: 'High', aqi: 170, pollutionType: 'Arsenic/Plastic', remediationSuggestion: 'Community-scale arsenic filters and river cleaning.' }
      ];

      const natureData: BaseSpot[] = [
        { id: 'safe-mawlynnong', lat: 25.2017, lng: 91.9167, type: 'nature', category: 'nature', status: 'safe', title: 'Mawlynnong, Meghalaya', description: 'Village Baseline: Cleanest village in Asia. Zero plastic tolerance.', aqi: 22 },
        { id: 'safe-kuttanad', lat: 9.3512, lng: 76.4038, type: 'nature', category: 'water', status: 'safe', title: 'Kuttanad, Kerala', description: 'Village Baseline: Proactive water body management and low TDS.', aqi: 35 },
        { id: 'safe-zanskar', lat: 33.4862, lng: 76.8833, type: 'nature', category: 'nature', status: 'safe', title: 'Zanskar, Ladakh', description: 'Remote Baseline: Pristine air and glacial water quality.', aqi: 15 },
        { id: 'safe-panvel', lat: 18.9894, lng: 73.1175, type: 'nature', category: 'nature', status: 'safe', title: 'Panvel Greens, Maharashtra', description: 'Society Baseline: Managed urban forest and waste segregation model.', aqi: 65 }
      ];

      setReports([...researchData, ...userReportList]);
      setNatureSpots(natureData);
      setLoading(false);
    });

    return () => unsubscribeReports();
  }, []);

  const addReport = (reportData: Omit<Report, 'id'>) => {
    addDoc(collection(db, 'reports'), {
      ...reportData,
      createdAt: serverTimestamp(),
      status: 'polluted'
    });
  };

  return { reports, natureSpots, loading, addReport };
}
