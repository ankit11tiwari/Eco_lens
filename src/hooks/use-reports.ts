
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
      
      // Comprehensive research-backed hotspots based on provided state-wise data
      const researchHotspots: Report[] = [
        {
          id: 'ap1', lat: 17.6868, lng: 83.2185, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Visakhapatnam, Andhra Pradesh', description: 'Moderate pollution issues with industrial effluents and plastic waste in the marine environment.',
          severity: 'Medium', pollutionType: 'Industrial Effluents', remediationSuggestion: 'Enhanced industrial wastewater treatment and coastal plastic cleanups.'
        },
        {
          id: 'br1', lat: 25.5941, lng: 85.1376, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Patna, Bihar', description: 'Poor environmental status due to arsenic contamination in groundwater and open dumping.',
          severity: 'High', pollutionType: 'Arsenic Contamination', remediationSuggestion: 'Advanced filtration systems for drinking water and scientific landfill management.'
        },
        {
          id: 'ct1', lat: 21.2514, lng: 81.6296, type: 'pollution', category: 'land', status: 'polluted',
          title: 'Raipur, Chhattisgarh', description: 'Poor quality index affected by mining runoff and industrial slag disposal.',
          severity: 'High', pollutionType: 'Mining Runoff', remediationSuggestion: 'Stabilization of slag heaps and mandatory runoff collection ponds.'
        },
        {
          id: 'gj1', lat: 23.0225, lng: 72.5714, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Ahmedabad, Gujarat', description: 'Moderate status with Sabarmati river toxicity and chemical waste concerns.',
          severity: 'Medium', pollutionType: 'Chemical Waste', remediationSuggestion: 'Sabarmati river rejuvenation projects and zero-discharge industrial norms.'
        },
        {
          id: 'hr1', lat: 28.4595, lng: 77.0266, type: 'pollution', category: 'air', status: 'polluted',
          title: 'Gurugram, Haryana', description: 'Very poor air quality due to construction dust and severe groundwater depletion.',
          severity: 'High', pollutionType: 'Construction Dust', remediationSuggestion: 'Mandatory green nets for construction and localized smog towers.'
        },
        {
          id: 'jh1', lat: 23.7957, lng: 86.4304, type: 'pollution', category: 'air', status: 'polluted',
          title: 'Dhanbad, Jharkhand', description: 'Poor air quality from coal dust and mining overburden issues.',
          severity: 'High', pollutionType: 'Coal Dust', remediationSuggestion: 'Sprinkling systems at mines and land reclamation of overburden sites.'
        },
        {
          id: 'mh1', lat: 19.0760, lng: 72.8777, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Mumbai, Maharashtra', description: 'Moderate pollution with marine sewage discharge and landfill pressure.',
          severity: 'Medium', pollutionType: 'Marine Sewage', remediationSuggestion: 'Deep-sea sewage outfalls upgrade and decentralised waste processing.'
        },
        {
          id: 'pb1', lat: 30.9010, lng: 75.8573, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Ludhiana, Punjab', description: 'Poor status due to textile dyeing effluents and agricultural waste.',
          severity: 'High', pollutionType: 'Textile Dyeing', remediationSuggestion: 'Common Effluent Treatment Plants (CETPs) for textile clusters.'
        },
        {
          id: 'rj1', lat: 26.9124, lng: 75.7873, type: 'pollution', category: 'air', status: 'polluted',
          title: 'Jaipur, Rajasthan', description: 'Moderate issues with hard water and desert dust accumulation.',
          severity: 'Medium', pollutionType: 'Desert Dust/Plastic', remediationSuggestion: 'Extensive urban greening and water softening plants.'
        },
        {
          id: 'tn1', lat: 13.0827, lng: 80.2707, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Chennai, Tamil Nadu', description: 'Moderate pollution in Adyar river with high toxicity and beach plastic.',
          severity: 'Medium', pollutionType: 'River Toxicity', remediationSuggestion: 'River mouth dredging and automated trash booms.'
        },
        {
          id: 'ts1', lat: 17.3850, lng: 78.4867, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Hyderabad, Telangana', description: 'Moderate issues in Musi River and pharmaceutical waste contamination.',
          severity: 'Medium', pollutionType: 'Pharma Waste', remediationSuggestion: 'Dedicated pharma waste treatment facility and Musi restoration.'
        },
        {
          id: 'up1', lat: 26.4499, lng: 80.3319, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Kanpur, Uttar Pradesh', description: 'Poor status of Ganga river due to chromium and tannery waste.',
          severity: 'High', pollutionType: 'Tannery Waste', remediationSuggestion: 'Strict enforcement of CETP and relocation of non-compliant units.'
        },
        {
          id: 'wb1', lat: 22.5726, lng: 88.3639, type: 'pollution', category: 'water', status: 'polluted',
          title: 'Kolkata, West Bengal', description: 'Moderate pollution in Hooghly with heavy metals and plastic clogging.',
          severity: 'Medium', pollutionType: 'Heavy Metals', remediationSuggestion: 'Bioremediation of wetlands and Hooghly bank management.'
        },
        {
          id: 'dl1', lat: 28.6139, lng: 77.2090, type: 'pollution', category: 'air', status: 'polluted',
          title: 'New Delhi, Delhi', description: 'Severe air pollution and Yamuna ammonia crisis; landfill crisis at Ghazipur.',
          severity: 'High', pollutionType: 'Landfill Crisis/Air', remediationSuggestion: 'Legacy waste mining at landfills and Odd-Even traffic norms.'
        },
        {
          id: 'dnh1', lat: 20.2765, lng: 73.0022, type: 'pollution', category: 'land', status: 'polluted',
          title: 'Silvassa, D&NH', description: 'Moderate industrial land pollution issues.',
          severity: 'Medium', pollutionType: 'Industrial Waste', remediationSuggestion: 'Improved industrial waste collection network.'
        }
      ];

      setReports(reportList.length > 0 ? [...researchHotspots, ...reportList] : researchHotspots);
      setLoading(false);
    });

    // Comprehensive research on "Safe Havens" and Satisfactory zones based on state data
    setNatureSpots([
      { 
        id: 'ar1', lat: 27.0844, lng: 93.6053, type: 'nature', category: 'nature', status: 'safe',
        title: 'Itanagar, Arunachal Pradesh', description: 'Good environmental quality with minimal pollution impact.' 
      },
      { 
        id: 'ga1', lat: 15.4909, lng: 73.8278, type: 'nature', category: 'nature', status: 'safe',
        title: 'Panaji, Goa', description: 'Good status despite minor microplastics; maintained as a coastal safe haven.' 
      },
      { 
        id: 'hp1', lat: 31.1048, lng: 77.1734, type: 'nature', category: 'nature', status: 'safe',
        title: 'Shimla, Himachal Pradesh', description: 'Satisfactory air quality, though tourism waste management is prioritized.' 
      },
      { 
        id: 'ka1', lat: 12.9716, lng: 77.5946, type: 'nature', category: 'water', status: 'safe',
        title: 'Bengaluru, Karnataka', description: 'Satisfactory status overall, focusing on lake restoration and e-waste management.' 
      },
      { 
        id: 'kl1', lat: 9.9312, lng: 76.2673, type: 'nature', category: 'nature', status: 'safe',
        title: 'Kochi, Kerala', description: 'Good status with clean backwaters and proactive sewage management.' 
      },
      { 
        id: 'mp1', lat: 22.7196, lng: 75.8577, type: 'nature', category: 'land', status: 'safe',
        title: 'Indore, Madhya Pradesh', description: 'Satisfactory status; India\'s cleanest city with managed river discharge.' 
      },
      { 
        id: 'me1', lat: 25.5788, lng: 91.8933, type: 'nature', category: 'nature', status: 'safe',
        title: 'Shillong, Meghalaya', description: 'Good air quality with community-driven environmental protection.' 
      },
      { 
        id: 'sk1', lat: 27.3314, lng: 88.6138, type: 'nature', category: 'nature', status: 'safe',
        title: 'Gangtok, Sikkim', description: 'Good status; Pioneer in plastic-free zones and organic living.' 
      },
      { 
        id: 'an1', lat: 11.6234, lng: 92.7265, type: 'nature', category: 'nature', status: 'safe',
        title: 'Port Blair, A&N Islands', description: 'Good environmental status with a focus on marine conservation.' 
      },
      { 
        id: 'jk1', lat: 34.0837, lng: 74.7973, type: 'nature', category: 'nature', status: 'safe',
        title: 'Srinagar, J&K', description: 'Satisfactory status, focusing on Dal Lake conservation.' 
      },
      { 
        id: 'la1', lat: 34.1526, lng: 77.5771, type: 'nature', category: 'nature', status: 'safe',
        title: 'Leh, Ladakh', description: 'Good status with minimal tourism impact in the high-altitude desert.' 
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
