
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
      setReports(reportList);
      setLoading(false);
    });

    // Curated "Safe Havens" focused on India's top eco-spots
    setNatureSpots([
      { 
        id: 's1', lat: 28.5921, lng: 77.2187, type: 'nature', category: 'nature', status: 'safe',
        title: 'Lodhi Garden Reserve', description: 'Major urban lung in Delhi. Monitored for clean air and historical biodiversity.' 
      },
      { 
        id: 's2', lat: 13.0305, lng: 80.2452, type: 'nature', category: 'nature', status: 'safe',
        title: 'Guindy National Park', description: 'Protected forest in Chennai ensuring stable oxygen levels and micro-habitat protection.' 
      },
      { 
        id: 's3', lat: 12.9141, lng: 74.8560, type: 'nature', category: 'nature', status: 'safe',
        title: 'Western Ghats Corridor', description: 'UNESCO heritage zone with pristine water sources and high air purity.' 
      },
      { 
        id: 's4', lat: 22.5626, lng: 88.3630, type: 'nature', category: 'nature', status: 'safe',
        title: 'Eco Park Kolkata', description: 'Restored wetlands providing a massive urban carbon sink.' 
      },
      { 
        id: 's5', lat: 19.2295, lng: 72.9184, type: 'nature', category: 'nature', status: 'safe',
        title: 'Sanjay Gandhi NP', description: 'Vital forest cover for Mumbai, acting as a natural air purifier.' 
      }
    ]);

    return () => unsubscribeReports();
  }, []);

  const addReport = async (reportData: Omit<Report, 'id'>) => {
    // Optimistically initiate the write
    addDoc(collection(db, 'reports'), {
      ...reportData,
      createdAt: serverTimestamp(),
      status: 'polluted'
    });
  };

  return { reports, natureSpots, loading, addReport };
}
