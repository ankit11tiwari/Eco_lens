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
      
      const researchData: Report[] = [
        // POLLUTED HOTSPOTS
        { id: 'res-gzb', lat: 28.6692, lng: 77.4538, type: 'pollution', category: 'air', status: 'polluted', title: 'Loni Suburban Zone, Ghaziabad', description: 'Extreme hazardous particulate matter from industrial fumes.', severity: 'Severe', aqi: 485, pollutionType: 'Industrial Smog', remediationSuggestion: 'Strict emissions monitoring and green belt creation.' },
        { id: 'res-noida', lat: 28.5355, lng: 77.3910, type: 'pollution', category: 'air', status: 'polluted', title: 'Sector 62 Industrial Belt, Noida', description: 'High construction dust and heavy traffic emissions.', severity: 'High', aqi: 360, pollutionType: 'Dust/Traffic', remediationSuggestion: 'Dust suppression systems and improved traffic flow.' },
        { id: 'res-kanpur', lat: 26.4499, lng: 80.3319, type: 'pollution', category: 'water', status: 'polluted', title: 'Jajmau Tannery Cluster, Kanpur', description: 'Heavy Chromium discharge into local water bodies.', severity: 'High', aqi: 210, pollutionType: 'Tannery Waste', remediationSuggestion: 'Upgrade Centralized Effluent Treatment Plants.' },
        { id: 'res-mundka', lat: 28.6829, lng: 77.0341, type: 'pollution', category: 'air', status: 'polluted', title: 'Mundka Industrial Area, Delhi', description: 'Hazardous fumes from unregulated small-scale industries.', severity: 'Severe', aqi: 410, pollutionType: 'Chemical Fumes', remediationSuggestion: 'Strict environmental compliance audits.' },
        { id: 'res-ghazipur', lat: 28.6256, lng: 77.3275, type: 'pollution', category: 'land', status: 'polluted', title: 'Ghazipur Landfill Perimeter', description: 'Massive landfill leachate affecting soil and groundwater.', severity: 'Severe', aqi: 280, pollutionType: 'Leachate', remediationSuggestion: 'Waste-to-energy plant acceleration and capping.' },
        { id: 'res-ggn', lat: 28.4595, lng: 77.0266, type: 'pollution', category: 'air', status: 'polluted', title: 'Udyog Vihar Phase 5, Gurugram', description: 'High PM2.5 from diesel generator sets and traffic.', severity: 'High', aqi: 340, pollutionType: 'Diesel Exhaust', remediationSuggestion: 'Transition to PNG/Green energy for backup power.' },
        { id: 'res-ludhiana', lat: 30.9010, lng: 75.8573, type: 'pollution', category: 'air', status: 'polluted', title: 'Gill Road Industrial Patch, Ludhiana', description: 'Heavy metal particulates from bicycle/auto industries.', severity: 'High', aqi: 310, pollutionType: 'Metallic Dust', remediationSuggestion: 'Scrubber installations in small units.' },
        { id: 'res-patna', lat: 25.5941, lng: 85.1376, type: 'pollution', category: 'air', status: 'polluted', title: 'Muradpur Hospital Belt, Patna', description: 'High biological load and PM10 from dense traffic.', severity: 'High', aqi: 320, pollutionType: 'Mixed Pollutants', remediationSuggestion: 'Medical waste segregation and pedestrianization.' },
        { id: 'res-jharia', lat: 23.7437, lng: 86.4111, type: 'pollution', category: 'land', status: 'polluted', title: 'Jharia Coalfields, Jharkhand', description: 'Underground coal fires causing land subsidence and toxic air.', severity: 'Severe', aqi: 450, pollutionType: 'Coal Fires', remediationSuggestion: 'Relocation of residents and fire containment.' },
        { id: 'res-asansol', lat: 23.6739, lng: 86.9524, type: 'pollution', category: 'air', status: 'polluted', title: 'Asansol Mining Zone, West Bengal', description: 'Massive coal dust from open-pit mining operations.', severity: 'High', aqi: 345, pollutionType: 'Coal Dust', remediationSuggestion: 'Increased water sprinkling on haul roads.' },
        { id: 'res-vapi', lat: 20.3708, lng: 72.9106, type: 'pollution', category: 'water', status: 'polluted', title: 'Vapi GIDC Chemical Estate, Gujarat', description: 'High COD/BOD levels in Damanganga river.', severity: 'Severe', aqi: 240, pollutionType: 'Chemical Effluent', remediationSuggestion: 'Zero Liquid Discharge enforcement.' },
        { id: 'res-tiruppur', lat: 11.1085, lng: 77.3411, type: 'pollution', category: 'water', status: 'polluted', title: 'Noyyal River Basin, Tamil Nadu', description: 'Textile dye accumulation in groundwater.', severity: 'High', aqi: 160, pollutionType: 'Textile Dye', remediationSuggestion: 'Advanced membrane filtration for dyeing units.' },
        { id: 'res-chandrapur', lat: 19.9510, lng: 79.2961, type: 'pollution', category: 'air', status: 'polluted', title: 'Thermal Power Plant Colony, Maharashtra', description: 'Fly ash contamination and high sulfur dioxide.', severity: 'High', aqi: 315, pollutionType: 'Fly Ash', remediationSuggestion: 'Flue Gas Desulfurization (FGD) systems.' },
        { id: 'res-ribhoi', lat: 25.9000, lng: 91.8833, type: 'pollution', category: 'air', status: 'polluted', title: 'Byrnihat Valley, Meghalaya', description: 'Trapped industrial emissions in a narrow valley.', severity: 'High', aqi: 290, pollutionType: 'Valley Smog', remediationSuggestion: 'Buffer zone between industries and hills.' },
        { id: 'res-faridabad', lat: 28.4089, lng: 77.3178, type: 'pollution', category: 'air', status: 'polluted', title: 'NIT Industrial Area, Faridabad', description: 'Mixed industrial particulate matter.', severity: 'High', aqi: 335, pollutionType: 'Industrial Dust', remediationSuggestion: 'Enhanced air filtration mandates.' },
        { id: 'res-muzaffarpur', lat: 26.1209, lng: 85.3647, type: 'pollution', category: 'air', status: 'polluted', title: 'Kanti Brick Kiln Ring, Bihar', description: 'Concentrated brick kiln smoke.', severity: 'High', aqi: 355, pollutionType: 'Coal Smoke', remediationSuggestion: 'Zig-zag kiln technology adoption.' },

        // CLEAN ZONES
        { id: 'safe-indore', lat: 22.7196, lng: 75.8577, type: 'nature', category: 'nature', status: 'safe', title: 'Vijay Nagar Residential, Indore', description: 'India\'s cleanest city baseline. Advanced waste management.', aqi: 45 },
        { id: 'safe-surat', lat: 21.1702, lng: 72.8311, type: 'nature', category: 'nature', status: 'safe', title: 'Dumas Road Green Zone, Surat', description: 'Urban landscaping and low emission transport model.', aqi: 52 },
        { id: 'safe-vizag', lat: 17.6868, lng: 83.2185, type: 'nature', category: 'nature', status: 'safe', title: 'RK Beach Clean Sector, Vizag', description: 'Pristine coastal air and community-led beach cleaning.', aqi: 48 },
        { id: 'safe-mysuru', lat: 12.2958, lng: 76.6394, type: 'nature', category: 'nature', status: 'safe', title: 'Gokulam Heritage Belt, Mysuru', description: 'Historic city with high tree cover and low noise.', aqi: 38 },
        { id: 'safe-chandigarh', lat: 30.7333, lng: 76.7794, type: 'nature', category: 'nature', status: 'safe', title: 'Sector 16 Rose Garden Area', description: 'Planned city layout with excellent air filtration.', aqi: 42 },
        { id: 'safe-mawlynnong', lat: 25.2017, lng: 91.9167, type: 'nature', category: 'nature', status: 'safe', title: 'Mawlynnong Cleanest Village', description: 'Asia\'s cleanest village. Zero waste living.', aqi: 18 },
        { id: 'safe-wayanad', lat: 11.6050, lng: 76.0830, type: 'nature', category: 'nature', status: 'safe', title: 'Kalpetta Hilly Greens, Kerala', description: 'Rainforest air quality and organic soil health.', aqi: 22 },
        { id: 'safe-gangtok', lat: 27.3314, lng: 88.6138, type: 'nature', category: 'nature', status: 'safe', title: 'MG Marg Clean Zone, Sikkim', description: 'Organic state with strict plastic bans.', aqi: 25 },
        { id: 'safe-bandipur', lat: 11.6661, lng: 76.6285, type: 'nature', category: 'nature', status: 'safe', title: 'Bandipur Eco Buffer Zone', description: 'Forest-protected air and natural biodiversity.', aqi: 20 },
        { id: 'safe-ambikapur', lat: 23.1251, lng: 83.1906, type: 'nature', category: 'nature', status: 'safe', title: 'Mainpat Eco Zone, Chhattisgarh', description: 'High altitude clean air and low carbon footprint.', aqi: 30 },
        { id: 'safe-tirupati', lat: 13.6285, lng: 79.4192, type: 'nature', category: 'nature', status: 'safe', title: 'Tirumala Foothills Colony', description: 'Strict environmental control zone.', aqi: 35 },
      ];

      setReports([...researchData, ...userReportList]);
      setNatureSpots(researchData.filter(s => s.status === 'safe'));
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