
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
    // 1. Subscribe to Live User Reports from Firestore
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsubscribeReports = onSnapshot(q, (snapshot) => {
      const userReportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      
      // 2. Comprehensive Ground-Level Research Baseline for India Cities/States
      const researchData: Report[] = [
        { id: 'city-1', lat: 28.6139, lng: 77.2090, type: 'pollution', category: 'air', status: 'polluted', title: 'New Delhi', description: 'Severe air quality. Yamuna Ammonia & Ghazipur Landfill Crisis.', severity: 'Severe', aqi: 450, pollutionType: 'Air/Water', remediationSuggestion: 'Ammonia treatment & immediate landfill mining.' },
        { id: 'city-2', lat: 19.0760, lng: 72.8777, type: 'pollution', category: 'water', status: 'polluted', title: 'Mumbai', description: 'Moderate pollution. Marine Sewage & Landfill Pressure.', severity: 'Medium', aqi: 160, pollutionType: 'Marine Sewage', remediationSuggestion: 'Upgrade sewage outfalls.' },
        { id: 'city-3', lat: 17.3850, lng: 78.4867, type: 'pollution', category: 'water', status: 'polluted', title: 'Hyderabad', description: 'Moderate pollution. Musi River Waste & Pharma Contamination.', severity: 'Medium', aqi: 145, pollutionType: 'Pharma Waste', remediationSuggestion: 'Dedicated effluent treatment.' },
        { id: 'city-4', lat: 23.0225, lng: 72.5714, type: 'pollution', category: 'water', status: 'polluted', title: 'Ahmedabad', description: 'Moderate pollution. Sabarmati Toxicity & Chemical Waste.', severity: 'Medium', aqi: 140, pollutionType: 'Chemical Waste', remediationSuggestion: 'Zero Liquid Discharge norms.' },
        { id: 'city-5', lat: 13.0827, lng: 80.2707, type: 'pollution', category: 'water', status: 'polluted', title: 'Chennai', description: 'Moderate pollution. Adyar Toxicity & Beach Plastic.', severity: 'Medium', aqi: 130, pollutionType: 'River Toxicity', remediationSuggestion: 'Coastal cleanup & river dredging.' },
        { id: 'city-6', lat: 22.5726, lng: 88.3639, type: 'pollution', category: 'water', status: 'polluted', title: 'Kolkata', description: 'Moderate pollution. Hooghly Heavy Metals & Plastic Clogging.', severity: 'Medium', aqi: 155, pollutionType: 'Heavy Metals', remediationSuggestion: 'Industrial effluent monitoring.' },
        { id: 'city-7', lat: 26.4499, lng: 80.3319, type: 'pollution', category: 'water', status: 'polluted', title: 'Kanpur', description: 'Poor quality. Ganga Chromium & Tannery Waste.', severity: 'High', aqi: 210, pollutionType: 'Chromium', remediationSuggestion: 'Centralized tannery effluent treatment.' },
        { id: 'city-8', lat: 25.5941, lng: 85.1376, type: 'pollution', category: 'water', status: 'polluted', title: 'Patna', description: 'Poor quality. Arsenic Contamination & Open Dumping.', severity: 'High', aqi: 190, pollutionType: 'Arsenic', remediationSuggestion: 'Community filtration & waste segregation.' },
        { id: 'city-9', lat: 28.6692, lng: 77.4538, type: 'pollution', category: 'air', status: 'polluted', title: 'Ghaziabad', description: 'Very Poor quality. Industrial Smoke & Landfill.', severity: 'High', aqi: 290, pollutionType: 'Industrial Smoke', remediationSuggestion: 'Electrostatic precipitators for factories.' },
        { id: 'city-10', lat: 30.9010, lng: 75.8573, type: 'pollution', category: 'water', status: 'polluted', title: 'Ludhiana', description: 'Poor quality. Textile Dyeing & Agricultural Waste.', severity: 'High', aqi: 230, pollutionType: 'Dyeing Waste', remediationSuggestion: 'CETP for textile clusters.' },
        { id: 'city-11', lat: 28.4595, lng: 77.0266, type: 'pollution', category: 'air', status: 'polluted', title: 'Gurugram', description: 'Very Poor quality. Groundwater Depletion & Construction Dust.', severity: 'High', aqi: 280, pollutionType: 'Dust', remediationSuggestion: 'Dust suppression & rainwater harvesting.' },
        { id: 'city-12', lat: 25.3176, lng: 82.9739, type: 'pollution', category: 'water', status: 'polluted', title: 'Varanasi', description: 'Poor quality. Ganga Microplastics & Religious Waste.', severity: 'High', aqi: 170, pollutionType: 'Religious Waste', remediationSuggestion: 'Eco-friendly disposal zones.' },
        { id: 'city-13', lat: 21.2514, lng: 81.6296, type: 'pollution', category: 'land', status: 'polluted', title: 'Raipur', description: 'Poor quality. Mining Runoff & Industrial Slag.', severity: 'High', aqi: 180, pollutionType: 'Mining Runoff', remediationSuggestion: 'Stabilization of slag heaps.' },
        { id: 'city-14', lat: 23.7957, lng: 86.4304, type: 'pollution', category: 'air', status: 'polluted', title: 'Dhanbad', description: 'Poor quality. Coal Dust & Mining Overburden.', severity: 'High', aqi: 220, pollutionType: 'Coal Dust', remediationSuggestion: 'Dust suppression in mining areas.' },
        { id: 'city-15', lat: 24.7914, lng: 85.0002, type: 'pollution', category: 'water', status: 'polluted', title: 'Gaya', description: 'Poor quality. Phalgu River Silt & Religious Waste.', severity: 'High', aqi: 185, pollutionType: 'River Silt', remediationSuggestion: 'Dredging & sewage treatment.' },
        { id: 'city-16', lat: 27.1767, lng: 78.0081, type: 'pollution', category: 'water', status: 'polluted', title: 'Agra', description: 'Moderate quality. Yamuna Sewage & Tourism Waste.', severity: 'Medium', aqi: 165, pollutionType: 'Sewage', remediationSuggestion: 'Upgrade treatment plants.' },
        { id: 'city-17', lat: 26.8467, lng: 80.9462, type: 'pollution', category: 'water', status: 'polluted', title: 'Lucknow', description: 'Moderate quality. Gomti River Sewage & Urban Waste.', severity: 'Medium', aqi: 175, pollutionType: 'Urban Waste', remediationSuggestion: 'Sewer interceptors.' },
        { id: 'city-18', lat: 21.1458, lng: 79.0882, type: 'pollution', category: 'water', status: 'polluted', title: 'Nagpur', description: 'Satisfactory pollution. Nag River Pollution & Mining Dust.', severity: 'Low', aqi: 90, pollutionType: 'Mining Dust', remediationSuggestion: 'River rejuvenation plan.' },
        { id: 'city-19', lat: 28.3670, lng: 77.3060, type: 'pollution', category: 'air', status: 'polluted', title: 'Faridabad', description: 'Very Poor quality. Industrial & Construction Dust.', severity: 'High', aqi: 310, pollutionType: 'Construction Dust', remediationSuggestion: 'Mandatory dust covers.' },
        { id: 'city-20', lat: 27.2044, lng: 77.4225, type: 'pollution', category: 'water', status: 'polluted', title: 'Firozabad', description: 'Poor quality. Glass Industry Smoke & Water Pollution.', severity: 'High', aqi: 240, pollutionType: 'Glass Slag', remediationSuggestion: 'Natural gas shift for factories.' }
      ];

      const natureData: BaseSpot[] = [
        { id: 'safe-1', lat: 12.9716, lng: 77.5946, type: 'nature', category: 'nature', status: 'safe', title: 'Bengaluru', description: 'Satisfactory. High-density canopy baseline zone.', aqi: 75 },
        { id: 'safe-2', lat: 9.9312, lng: 76.2673, type: 'nature', category: 'water', status: 'safe', title: 'Kochi', description: 'Good. Proactive backwater management.', aqi: 45 },
        { id: 'safe-3', lat: 22.7196, lng: 75.8577, type: 'nature', category: 'land', status: 'safe', title: 'Indore', description: 'Cleanest city. Excellent managed waste systems.', aqi: 65 },
        { id: 'safe-4', lat: 30.7333, lng: 76.7794, type: 'nature', category: 'nature', status: 'safe', title: 'Chandigarh', description: 'Best-managed urban green zone in India.', aqi: 55 },
        { id: 'safe-5', lat: 34.0837, lng: 74.7973, type: 'nature', category: 'nature', status: 'safe', title: 'Srinagar', description: 'Satisfactory. Dal Lake conservation efforts.', aqi: 50 },
        { id: 'safe-6', lat: 12.9141, lng: 74.8560, type: 'nature', category: 'nature', status: 'safe', title: 'Mangaluru', description: 'Good marine plastic management.', aqi: 40 },
        { id: 'safe-7', lat: 24.5854, lng: 73.7125, type: 'nature', category: 'nature', status: 'safe', title: 'Udaipur', description: 'Satisfactory lake eutrophication management.', aqi: 70 },
        { id: 'safe-8', lat: 30.3165, lng: 78.0322, type: 'nature', category: 'nature', status: 'safe', title: 'Dehradun', description: 'Satisfactory construction waste management.', aqi: 60 },
        { id: 'safe-9', lat: 18.5204, lng: 73.8567, type: 'nature', category: 'nature', status: 'safe', title: 'Pune', description: 'Satisfactory. Mula-Mutha pollution management in early stages.', aqi: 85 },
        { id: 'safe-10', lat: 19.2183, lng: 72.9781, type: 'nature', category: 'nature', status: 'safe', title: 'Thane', description: 'Moderate pollution, but high forest cover baseline.', aqi: 110 }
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
