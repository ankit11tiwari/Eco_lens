
"use client";

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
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
    const q = query(collection(db, 'reports'));
    const unsubscribeReports = onSnapshot(q, (snapshot) => {
      const reportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      setReports(reportList);
      setLoading(false);
    });

    // Mock data based on Indian Environmental Status reports (Air/Water)
    setNatureSpots([
      // SAFE AREAS (Green)
      { 
        id: 's1', lat: 28.5921, lng: 77.2187, type: 'nature', category: 'nature', status: 'safe',
        title: 'Lodhi Garden Reserve', description: 'Consistently monitored urban lung of Delhi. Maintaining safe PM2.5 levels via intensive plantation.' 
      },
      { 
        id: 's2', lat: 13.0305, lng: 80.2452, type: 'nature', category: 'nature', status: 'safe',
        title: 'Adyar Estuary Protection', description: 'Restored ecosystem in Chennai. Water quality index shows high dissolved oxygen levels.' 
      },
      { 
        id: 's3', lat: 20.2524, lng: 85.8064, type: 'nature', category: 'nature', status: 'safe',
        title: 'Chandaka Forest', description: 'Pristine wildlife corridor near Bhubaneswar. Exceptional air quality and soil health.' 
      },
      
      // POLLUTED AREAS (Red) - Based on Link Data (Ganga/Yamuna status)
      { 
        id: 'p1', lat: 28.6946, lng: 77.2291, type: 'pollution', category: 'water', status: 'polluted',
        title: 'Yamuna River - Wazirabad', description: 'Critical water pollution status. High BOD and fecal coliform levels reported due to untreated industrial discharge.' 
      },
      { 
        id: 'p2', lat: 25.3176, lng: 83.0062, type: 'pollution', category: 'water', status: 'polluted',
        title: 'Ganga River - Varanasi', description: 'Ganga action plan monitoring shows alarming levels of water contamination in specific ghat stretches.' 
      },
      { 
        id: 'p3', lat: 28.6139, lng: 77.2090, type: 'pollution', category: 'air', status: 'polluted',
        title: 'Central Delhi Air Corridor', description: 'High PM10 and PM2.5 concentrations during winter months. Classified as severe environmental zone.' 
      },
      { 
        id: 'p4', lat: 19.0760, lng: 72.8777, type: 'pollution', category: 'land', status: 'polluted',
        title: 'Deonar Landfill Vicinity', description: 'Severe soil degradation and methane emissions. Long-term land pollution monitoring site.' 
      }
    ]);

    return () => unsubscribeReports();
  }, []);

  const addReport = async (reportData: Omit<Report, 'id'>) => {
    try {
      await addDoc(collection(db, 'reports'), {
        ...reportData,
        status: 'polluted', // New reports are classified as polluted by default
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error adding report: ", error);
      throw error;
    }
  };

  return { reports, natureSpots, loading, addReport };
}
