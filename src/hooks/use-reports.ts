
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

    // Nature spots in India for discovery feature
    setNatureSpots([
      { id: 'n1', lat: 28.5921, lng: 77.2187, type: 'nature', title: 'Lodhi Garden, Delhi', description: 'A city park containing tombs of the Lodi dynasty and beautiful greenery.' },
      { id: 'n2', lat: 12.9763, lng: 77.5913, type: 'nature', title: 'Cubbon Park, Bangalore', description: 'A major sightseeing attraction and lung area of the city.' },
      { id: 'n3', lat: 19.2295, lng: 72.9192, type: 'nature', title: 'Sanjay Gandhi National Park, Mumbai', description: 'One of the very few national parks situated within a city limit.' },
      { id: 'n4', lat: 13.0305, lng: 80.2452, type: 'nature', title: 'Theosophical Society Garden, Chennai', description: 'Sprawling gardens with ancient Banyan trees and river views.' }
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
