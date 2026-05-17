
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
  severity?: 'Low' | 'Medium' | 'High';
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
    // 1. Subscribe to Live User Reports from Firestore
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsubscribeReports = onSnapshot(q, (snapshot) => {
      const userReportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      
      // 2. Comprehensive Ground-Level Research Baseline (Consolidated from User Data)
      const researchData: Report[] = [
        // Severe/Poor Air Quality Zones
        { id: 'c1', lat: 28.6139, lng: 77.2090, type: 'pollution', category: 'air', status: 'polluted', title: 'Delhi', description: 'Severe air quality (AQI 350+). Yamuna Ammonia crisis & Ghazipur Landfill overload.', severity: 'High', aqi: 350, pollutionType: 'Industrial/Landfill', remediationSuggestion: 'Ammonia treatment & immediate landfill mining.' },
        { id: 'c2', lat: 28.6692, lng: 77.4538, type: 'pollution', category: 'air', status: 'polluted', title: 'Ghaziabad, UP', description: 'Very poor industrial smoke & construction dust clusters.', severity: 'High', aqi: 290, pollutionType: 'Dust/Smoke', remediationSuggestion: 'Electrostatic precipitators for factories.' },
        { id: 'c3', lat: 28.4595, lng: 77.0266, type: 'pollution', category: 'air', status: 'polluted', title: 'Gurugram, HR', description: 'Very poor construction dust & groundwater depletion.', severity: 'High', aqi: 280, pollutionType: 'Construction', remediationSuggestion: 'Dust suppression & rainwater harvesting.' },
        { id: 'c4', lat: 26.4499, lng: 80.3319, type: 'pollution', category: 'water', status: 'polluted', title: 'Kanpur, UP', description: 'Ganga Chromium toxicity & tannery waste discharge.', severity: 'High', aqi: 210, pollutionType: 'Chromium', remediationSuggestion: 'Centralized tannery effluent treatment.' },
        { id: 'c5', lat: 25.5941, lng: 85.1376, type: 'pollution', category: 'water', status: 'polluted', title: 'Patna, BR', description: 'Arsenic contamination & open river-bank dumping.', severity: 'High', aqi: 190, pollutionType: 'Arsenic', remediationSuggestion: 'Community filtration & waste segregation.' },
        { id: 'c6', lat: 19.0760, lng: 72.8777, type: 'pollution', category: 'water', status: 'polluted', title: 'Mumbai, MH', description: 'Marine sewage discharge & landfill pressure.', severity: 'Medium', aqi: 160, pollutionType: 'Marine Sewage', remediationSuggestion: 'Upgrade sewage outfalls.' },
        { id: 'c7', lat: 17.3850, lng: 78.4867, type: 'pollution', category: 'water', status: 'polluted', title: 'Hyderabad, TS', description: 'Musi river waste & pharma contamination.', severity: 'Medium', aqi: 145, pollutionType: 'Pharma Waste', remediationSuggestion: 'Dedicated effluent treatment.' },
        { id: 'c8', lat: 13.0827, lng: 80.2707, type: 'pollution', category: 'water', status: 'polluted', title: 'Chennai, TN', description: 'Adyar river toxicity & beach plastic accumulation.', severity: 'Medium', aqi: 130, pollutionType: 'River Toxicity', remediationSuggestion: 'Coastal cleanup & river dredging.' },
        { id: 'c9', lat: 23.0225, lng: 72.5714, type: 'pollution', category: 'water', status: 'polluted', title: 'Ahmedabad, GJ', description: 'Sabarmati toxicity & chemical waste issues.', severity: 'Medium', aqi: 140, pollutionType: 'Chemical Waste', remediationSuggestion: 'Zero Liquid Discharge norms.' },
        { id: 'c10', lat: 30.9010, lng: 75.8573, type: 'pollution', category: 'water', status: 'polluted', title: 'Ludhiana, PB', description: 'Textile dyeing effluents & agricultural waste.', severity: 'High', aqi: 230, pollutionType: 'Dyeing Waste', remediationSuggestion: 'CETP for textile clusters.' },
        { id: 'c11', lat: 21.2514, lng: 81.6296, type: 'pollution', category: 'land', status: 'polluted', title: 'Raipur, CT', description: 'Mining runoff & industrial slag dumps.', severity: 'High', aqi: 180, pollutionType: 'Slag/Runoff', remediationSuggestion: 'Stabilization of slag heaps.' },
        { id: 'c12', lat: 25.3176, lng: 82.9739, type: 'pollution', category: 'water', status: 'polluted', title: 'Varanasi, UP', description: 'Ganga microplastics & religious waste.', severity: 'High', aqi: 170, pollutionType: 'Religious Waste', remediationSuggestion: 'Eco-friendly disposal zones.' }
      ];

      const natureData: BaseSpot[] = [
        // Satisfactory/Good Status Havens
        { id: 's1', lat: 12.9716, lng: 77.5946, type: 'nature', category: 'nature', status: 'safe', title: 'Bengaluru, KA', description: 'Satisfactory; High-density canopy baseline zone.', aqi: 75 },
        { id: 's2', lat: 9.9312, lng: 76.2673, type: 'nature', category: 'water', status: 'safe', title: 'Kochi, KL', description: 'Good status; Proactive backwater management.', aqi: 45 },
        { id: 's3', lat: 22.7196, lng: 75.8577, type: 'nature', category: 'land', status: 'safe', title: 'Indore, MP', description: 'Cleanest city; Excellent managed waste systems.', aqi: 65 },
        { id: 's4', lat: 30.7333, lng: 76.7794, type: 'nature', category: 'nature', status: 'safe', title: 'Chandigarh, CH', description: 'Best-managed urban green zone in India.', aqi: 55 },
        { id: 's5', lat: 34.0837, lng: 74.7973, type: 'nature', category: 'nature', status: 'safe', title: 'Srinagar, JK', description: 'Dal Lake conservation efforts in progress.', aqi: 50 },
        { id: 's6', lat: 12.9141, lng: 74.8560, type: 'nature', category: 'nature', status: 'safe', title: 'Mangaluru, KA', description: 'Good marine plastic management.', aqi: 40 },
        { id: 's7', lat: 30.3165, lng: 78.0322, type: 'nature', category: 'nature', status: 'safe', title: 'Dehradun, UK', description: 'Satisfactory construction waste management.', aqi: 60 },
        { id: 's8', lat: 28.5931, lng: 77.2197, type: 'nature', category: 'nature', status: 'safe', title: 'Lodhi Garden', description: 'Urban lung of Delhi; active monitoring.', aqi: 120 }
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
    }).catch(err => {
      console.error("Firestore Save Error:", err);
    });
  };

  return { reports, natureSpots, loading, addReport };
}
