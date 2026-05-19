
"use client";

import { useState, useMemo } from 'react';
import { collection, addDoc, serverTimestamp, orderBy, query } from 'firebase/firestore';
import { useFirestore, useCollection } from '@/firebase';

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
  const db = useFirestore();
  
  const reportsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: userReports, loading } = useCollection<Report>(reportsQuery);

  const researchData: BaseSpot[] = useMemo(() => [
    { id: 'res-gzb', lat: 28.6692, lng: 77.4538, type: 'pollution', category: 'air', status: 'polluted', title: 'Loni Suburban Zone, Ghaziabad', description: 'Extreme hazardous particulate matter from industrial fumes.', severity: 'Severe', aqi: 485, pollutionType: 'Industrial Smog', remediationSuggestion: 'Strict emissions monitoring and green belt creation.' },
    { id: 'res-noida', lat: 28.5355, lng: 77.3910, type: 'pollution', category: 'air', status: 'polluted', title: 'Sector 62 Industrial Belt, Noida', description: 'High construction dust and heavy traffic emissions.', severity: 'High', aqi: 360, pollutionType: 'Dust/Traffic', remediationSuggestion: 'Dust suppression systems and improved traffic flow.' },
    { id: 'res-kanpur', lat: 26.4499, lng: 80.3319, type: 'pollution', category: 'water', status: 'polluted', title: 'Jajmau Tannery Cluster, Kanpur', description: 'Heavy Chromium discharge into local water bodies.', severity: 'High', aqi: 210, pollutionType: 'Tannery Waste', remediationSuggestion: 'Upgrade Centralized Effluent Treatment Plants.' },
    { id: 'res-mundka', lat: 28.6829, lng: 77.0341, type: 'pollution', category: 'air', status: 'polluted', title: 'Mundka Industrial Area, Delhi', description: 'Hazardous fumes from unregulated small-scale industries.', severity: 'Severe', aqi: 410, pollutionType: 'Chemical Fumes', remediationSuggestion: 'Strict environmental compliance audits.' },
    { id: 'res-ghazipur', lat: 28.6256, lng: 77.3275, type: 'pollution', category: 'land', status: 'polluted', title: 'Ghazipur Landfill Perimeter', description: 'Massive landfill leachate affecting soil and groundwater.', severity: 'Severe', aqi: 280, pollutionType: 'Leachate', remediationSuggestion: 'Waste-to-energy plant acceleration and capping.' },
    { id: 'safe-indore-base', lat: 22.7196, lng: 75.8577, type: 'nature', category: 'nature', status: 'safe', title: 'Vijay Nagar Residential, Indore', description: 'India\'s cleanest city baseline. Advanced waste management.', aqi: 45 },
    { id: 'safe-mawlynnong-base', lat: 25.2017, lng: 91.9167, type: 'nature', category: 'nature', status: 'safe', title: 'Mawlynnong Cleanest Village', description: 'Asia\'s cleanest village. Zero waste living.', aqi: 18 },
  ], []);

  const allSpots = useMemo(() => {
    const researchIds = new Set(researchData.map(d => d.id));
    const uniqueUserReports = userReports ? userReports.filter(r => !researchIds.has(r.id)) : [];
    return [...researchData, ...uniqueUserReports];
  }, [researchData, userReports]);

  const addReport = (reportData: Omit<Report, 'id'>) => {
    if (!db) return;
    addDoc(collection(db, 'reports'), {
      ...reportData,
      createdAt: serverTimestamp(),
      status: 'polluted'
    });
  };

  return { allSpots, loading, addReport };
}
