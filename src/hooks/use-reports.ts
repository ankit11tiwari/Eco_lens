
"use client";

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/services/firebase';

export interface BaseSpot {
  id: string;
  lat: number;
  lng: number;
  type: 'pollution' | 'nature';
  title: string;
  description: string;
}

export interface Report extends BaseSpot {
  type: 'pollution';
  pollutionType?: string;
  imageUrl?: string;
  createdAt?: any;
}

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [natureSpots, setNatureSpots] = useState<BaseSpot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for pollution reports
    const q = query(collection(db, 'reports'));
    const unsubscribeReports = onSnapshot(q, (snapshot) => {
      const reportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      setReports(reportList);
      setLoading(false);
    });

    // Mock some nature spots for discovery feature
    setNatureSpots([
      { id: 'n1', lat: 51.505, lng: -0.09, type: 'nature', title: 'Central Park Greenery', description: 'A lovely place for morning walks.' },
      { id: 'n2', lat: 51.51, lng: -0.1, type: 'nature', title: 'Riverside Path', description: 'Great biodiversity near the river.' }
    ]);

    return () => unsubscribeReports();
  }, []);

  const addReport = async (reportData: Omit<Report, 'id'>) => {
    try {
      await addDoc(collection(db, 'reports'), {
        ...reportData,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error adding report: ", error);
      throw error;
    }
  };

  return { reports, natureSpots, loading, addReport };
}
