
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
}

export interface Report extends BaseSpot {
  type: 'pollution';
  pollutionType?: string;
  createdAt?: any;
}

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [natureSpots, setNatureSpots] = useState<BaseSpot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real reports from Firestore
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsubscribeReports = onSnapshot(q, (snapshot) => {
      const reportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      setReports(reportList);
      setLoading(false);
    });

    // Curated safe spots across India
    setNatureSpots([
      { 
        id: 's1', lat: 28.5921, lng: 77.2187, type: 'nature', category: 'nature', status: 'safe',
        title: 'Lodhi Garden Reserve', description: 'Consistently monitored urban lung of Delhi. Maintaining safe PM2.5 levels.' 
      },
      { 
        id: 's2', lat: 13.0305, lng: 80.2452, type: 'nature', category: 'nature', status: 'safe',
        title: 'Adyar Estuary', description: 'Restored ecosystem in Chennai. High water quality index.' 
      },
      { 
        id: 's3', lat: 12.9716, lng: 77.5946, type: 'nature', category: 'nature', status: 'safe',
        title: 'Cubbon Park', description: 'Lush greenery in Bangalore providing clean air to the city center.' 
      }
    ]);

    return () => unsubscribeReports();
  }, []);

  const addReport = async (reportData: Omit<Report, 'id'>) => {
    addDoc(collection(db, 'reports'), {
      ...reportData,
      createdAt: serverTimestamp(),
    });
  };

  return { reports, natureSpots, loading, addReport };
}
