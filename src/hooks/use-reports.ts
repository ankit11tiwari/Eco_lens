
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
      
      // Merge with some research-backed historical pollution hotspots if Firestore is empty
      const researchHotspots: Report[] = [
        {
          id: 'r1', lat: 28.6990, lng: 77.1384, type: 'pollution', category: 'air', status: 'polluted',
          title: 'Wazirpur Industrial Area', description: 'High concentration of suspended particulate matter due to metal finishing units.',
          severity: 'High', pollutionType: 'Industrial Smog', remediationSuggestion: 'Install high-efficiency scrubbers and monitor stack emissions.'
        },
        {
          id: 'r2', lat: 22.5167, lng: 88.3833, type: 'pollution', category: 'water', status: 'polluted',
          title: 'East Kolkata Wetlands (Encroached)', description: 'Increasing heavy metal runoff from local small-scale industries affecting the natural filtration.',
          severity: 'Medium', pollutionType: 'Chemical Runoff', remediationSuggestion: 'Restoration of buffer zones and strict waste discharge audits.'
        },
        {
          id: 'r3', lat: 19.0176, lng: 72.8561, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Mithi River Mouth', description: 'Significant plastic waste accumulation and untreated sewage discharge.',
          severity: 'High', pollutionType: 'Marine Plastic', remediationSuggestion: 'Installation of floating trash barriers and expanding STP capacity.'
        }
      ];

      setReports(reportList.length > 0 ? reportList : researchHotspots);
      setLoading(false);
    });

    // Ground-level research on "Safe Havens" in India
    setNatureSpots([
      { 
        id: 's1', lat: 28.5921, lng: 77.2187, type: 'nature', category: 'nature', status: 'safe',
        title: 'Lodhi Garden Reserve', description: 'Historical urban forest acting as a major oxygen hub for Central Delhi. High biodiversity count.' 
      },
      { 
        id: 's2', lat: 30.0668, lng: 78.2671, type: 'nature', category: 'water', status: 'safe',
        title: 'Rishikesh Ganga Corridor', description: 'Category A water quality maintained through strict religious and environmental protection zones.' 
      },
      { 
        id: 's3', lat: 10.1518, lng: 77.0619, type: 'nature', category: 'nature', status: 'safe',
        title: 'Eravikulam National Park', description: 'Pristine mountain ecosystem with zero industrial influence. Ideal air purity index.' 
      },
      { 
        id: 's4', lat: 24.6000, lng: 92.7472, type: 'nature', category: 'nature', status: 'safe',
        title: 'Mawlynnong Buffer Zone', description: 'Community-led waste management success story. Zero land pollution recorded.' 
      },
      { 
        id: 's5', lat: 12.9141, lng: 74.8560, type: 'nature', category: 'land', status: 'safe',
        title: 'Western Ghats Sacred Groves', description: 'Protected indigenous forests maintaining soil health and preventing land degradation.' 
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
