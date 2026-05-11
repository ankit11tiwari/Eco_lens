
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
      const reportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      
      // Comprehensive research-backed pollution hotspots across India
      const researchHotspots: Report[] = [
        // NORTH
        {
          id: 'n1', lat: 28.6990, lng: 77.1384, type: 'pollution', category: 'air', status: 'polluted',
          title: 'Wazirpur Industrial Cluster, Delhi', description: 'Chronic high PM2.5 levels from stainless steel pickling units and small-scale industries.',
          severity: 'High', pollutionType: 'Industrial Smog', remediationSuggestion: 'Switching to gas-based fuel and mandatory installation of electrostatic precipitators.'
        },
        {
          id: 'n2', lat: 26.4499, lng: 80.3319, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Jajmau Tannery Belt, Kanpur', description: 'Major discharge of chromium and chemical waste into the Ganga river from over 400 tanneries.',
          severity: 'High', pollutionType: 'Chemical Effluents', remediationSuggestion: 'Strict enforcement of Common Effluent Treatment Plant (CETP) protocols and zero liquid discharge.'
        },
        // WEST
        {
          id: 'w1', lat: 19.0176, lng: 72.8561, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Mithi River, Mumbai', description: 'Massive accumulation of plastic waste and untreated domestic sewage flowing into the Mahim Bay.',
          severity: 'High', pollutionType: 'Plastic & Sewage', remediationSuggestion: 'River rejuvenation via dredging and installation of massive trash booms at multiple points.'
        },
        {
          id: 'w2', lat: 20.3667, lng: 72.9167, type: 'pollution', category: 'land', status: 'polluted',
          title: 'Vapi Industrial Estate, Gujarat', description: 'Listed as one of the most polluted places globally due to heavy metal soil contamination.',
          severity: 'High', pollutionType: 'Hazardous Waste', remediationSuggestion: 'Soil remediation through bioremediation and strict monitoring of groundwater contamination.'
        },
        // SOUTH
        {
          id: 's_p1', lat: 12.9370, lng: 77.6740, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Bellandur Lake, Bangalore', description: 'Infamous for toxic chemical froth fires caused by excessive phosphate and untreated sewage influx.',
          severity: 'High', pollutionType: 'Chemical Froth', remediationSuggestion: 'Construction of wetlands for natural filtration and immediate closure of non-compliant STPs.'
        },
        {
          id: 's_p2', lat: 13.2161, lng: 80.3233, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Ennore Creek, Chennai', description: 'Thermal power plant fly ash discharge and industrial leaks affecting local marine biodiversity.',
          severity: 'High', pollutionType: 'Fly Ash Contamination', remediationSuggestion: 'Relining of ash ponds and restoration of mangroves to act as natural filters.'
        },
        // EAST
        {
          id: 'e1', lat: 23.7957, lng: 86.4304, type: 'pollution', category: 'land', status: 'polluted',
          title: 'Jharia Coal Fields, Jharkhand', description: 'Centuries-old underground coal fires leading to massive land subsidence and toxic gas leaks.',
          severity: 'High', pollutionType: 'Underground Fire & Gas', remediationSuggestion: 'Scientific evacuation and land reclamation using fly ash filling methods.'
        },
        {
          id: 'e2', lat: 22.5167, lng: 88.3833, type: 'pollution', category: 'water', status: 'polluted',
          title: 'East Kolkata Wetlands', description: 'Encroachment of urban development on these natural wastewater treatment systems.',
          severity: 'Medium', pollutionType: 'Urban Encroachment', remediationSuggestion: 'Demarcation of strict eco-sensitive zones and preventing further land-use conversion.'
        }
      ];

      setReports(reportList.length > 0 ? [...researchHotspots, ...reportList] : researchHotspots);
      setLoading(false);
    });

    // Comprehensive research on "Safe Havens" and high-quality zones in India
    setNatureSpots([
      { 
        id: 'sh1', lat: 28.5921, lng: 77.2187, type: 'nature', category: 'nature', status: 'safe',
        title: 'Lodhi Garden Reserve, Delhi', description: 'A 90-acre urban park providing a critical oxygen hub in the heart of the capital.' 
      },
      { 
        id: 'sh2', lat: 30.0668, lng: 78.2671, type: 'nature', category: 'water', status: 'safe',
        title: 'Upper Ganga, Rishikesh', description: 'Maintains Category A water quality due to high self-purification capacity and reduced industrial activity.' 
      },
      { 
        id: 'sh3', lat: 25.2014, lng: 92.0150, type: 'nature', category: 'land', status: 'safe',
        title: 'Mawlynnong Village, Meghalaya', description: 'Voted as Asia\'s cleanest village; zero land pollution through community-led waste management.' 
      },
      { 
        id: 'sh4', lat: 10.1518, lng: 77.0619, type: 'nature', category: 'air', status: 'safe',
        title: 'Eravikulam Ecosystem, Kerala', description: 'Pristine air quality and protected land in the high altitudes of the Western Ghats.' 
      },
      { 
        id: 'sh5', lat: 11.1303, lng: 76.4294, type: 'nature', category: 'nature', status: 'safe',
        title: 'Silent Valley National Park', description: 'Tropical evergreen forest with zero industrial footprint, preserving ancient soil and air quality.' 
      },
      { 
        id: 'sh6', lat: 12.9141, lng: 74.8560, type: 'nature', category: 'land', status: 'safe',
        title: 'Western Ghats Sacred Groves', description: 'Ancient forests protected by local communities, maintaining deep soil health and biodiversity.' 
      },
      {
        id: 'sh7', lat: 32.5362, lng: 76.0328, type: 'nature', category: 'air', status: 'safe',
        title: 'Khajjiar Valley, Himachal', description: 'Known as "Mini Switzerland", this high-altitude meadow maintains exceptional air purity.'
      }
    ]);

    return () => unsubscribeReports();
  }, []);

  const addReport = async (reportData: Omit<Report, 'id'>) => {
    addDoc(collection(db, 'reports'), {
      ...reportData,
      createdAt: serverTimestamp(),
      status: 'polluted'
    });
  };

  return { reports, natureSpots, loading, addReport };
}
