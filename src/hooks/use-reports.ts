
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
    // Real-time pollution reports from Firestore
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsubscribeReports = onSnapshot(q, (snapshot) => {
      const reportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      setReports(reportList);
      setLoading(false);
    });

    // Curated "Safe Havens" across India
    setNatureSpots([
      { 
        id: 's1', lat: 28.5921, lng: 77.2187, type: 'nature', category: 'nature', status: 'safe',
        title: 'Lodhi Garden Reserve', description: 'Major urban lung in Delhi. Monitored for clean air and biodiversity.' 
      },
      { 
        id: 's2', lat: 13.0305, lng: 80.2452, type: 'nature', category: 'nature', status: 'safe',
        title: 'Guindy National Park', description: 'Protected forest in Chennai ensuring stable PM2.5 levels.' 
      },
      { 
        id: 's3', lat: 12.9716, lng: 77.5946, type: 'nature', category: 'nature', status: 'safe',
        title: 'Lalbagh Botanical', description: 'Critical green cover in Bangalore maintaining safe air quality index.' 
      },
      { 
        id: 's4', lat: 22.5626, lng: 88.3630, type: 'nature', category: 'nature', status: 'safe',
        title: 'Eco Park Kolkata', description: 'Restored ecological zone providing a clean water and air buffer.' 
      }
    ]);

    return () => unsubscribeReports();
  }, []);

  const addReport = async (reportData: Omit<Report, 'id'>) => {
    await addDoc(collection(db, 'reports'), {
      ...reportData,
      createdAt: serverTimestamp(),
      status: 'polluted' // All user reports are categorized as polluted zones
    });
  };

  return { reports, natureSpots, loading, addReport };
}
