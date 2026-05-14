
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
      const userReportList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      
      // Comprehensive city-level research data provided by user
      const researchData: Report[] = [
        // Polluted Cities (Moderate to Severe)
        { id: 'c1', lat: 19.0760, lng: 72.8777, type: 'pollution', category: 'water', status: 'polluted', title: 'Mumbai, MH', description: 'Marine sewage discharge and landfill pressure.', severity: 'Medium', pollutionType: 'Marine Sewage', remediationSuggestion: 'Upgrade sewage outfalls and landfill mining.' },
        { id: 'c2', lat: 28.6139, lng: 77.2090, type: 'pollution', category: 'air', status: 'polluted', title: 'Delhi, DL', description: 'Severe air pollution; Yamuna ammonia and landfill crisis.', severity: 'High', pollutionType: 'Industrial/Landfill', remediationSuggestion: 'Ammonia treatment plants and smog towers.' },
        { id: 'c3', lat: 17.3850, lng: 78.4867, type: 'pollution', category: 'water', status: 'polluted', title: 'Hyderabad, TS', description: 'Musi river waste and pharma contamination.', severity: 'Medium', pollutionType: 'Pharma Waste', remediationSuggestion: 'Dedicated effluent treatment for pharma clusters.' },
        { id: 'c4', lat: 23.0225, lng: 72.5714, type: 'pollution', category: 'water', status: 'polluted', title: 'Ahmedabad, GJ', description: 'Sabarmati toxicity and chemical waste issues.', severity: 'Medium', pollutionType: 'Chemical Waste', remediationSuggestion: 'Zero Liquid Discharge (ZLD) norms.' },
        { id: 'c5', lat: 13.0827, lng: 80.2707, type: 'pollution', category: 'water', status: 'polluted', title: 'Chennai, TN', description: 'Adyar river toxicity and beach plastic.', severity: 'Medium', pollutionType: 'River Toxicity', remediationSuggestion: 'Coastal cleanup and river dredging.' },
        { id: 'c6', lat: 22.5726, lng: 88.3639, type: 'pollution', category: 'water', status: 'polluted', title: 'Kolkata, WB', description: 'Hooghly heavy metals and plastic clogging.', severity: 'Medium', pollutionType: 'Heavy Metals', remediationSuggestion: 'Industrial effluent monitoring.' },
        { id: 'c7', lat: 26.9124, lng: 75.7873, type: 'pollution', category: 'land', status: 'polluted', title: 'Jaipur, RJ', description: 'Hard water issues and desert dust/plastic.', severity: 'Medium', pollutionType: 'Desert Dust', remediationSuggestion: 'Urban greening and waste segregation.' },
        { id: 'c8', lat: 26.8467, lng: 80.9462, type: 'pollution', category: 'water', status: 'polluted', title: 'Lucknow, UP', description: 'Gomti river sewage and urban waste.', severity: 'Medium', pollutionType: 'Sewage', remediationSuggestion: 'STP capacity expansion.' },
        { id: 'c9', lat: 26.4499, lng: 80.3319, type: 'pollution', category: 'water', status: 'polluted', title: 'Kanpur, UP', description: 'Ganga chromium and tannery waste.', severity: 'High', pollutionType: 'Chromium', remediationSuggestion: 'Centralized tannery effluent treatment.' },
        { id: 'c10', lat: 17.6868, lng: 83.2185, type: 'pollution', category: 'land', status: 'polluted', title: 'Visakhapatnam, AP', description: 'Industrial effluents and plastic waste.', severity: 'Medium', pollutionType: 'Industrial Waste', remediationSuggestion: 'Port-side waste management.' },
        { id: 'c11', lat: 25.5941, lng: 85.1376, type: 'pollution', category: 'water', status: 'polluted', title: 'Patna, BR', description: 'Arsenic contamination and open dumping.', severity: 'High', pollutionType: 'Arsenic', remediationSuggestion: 'Community filtration units.' },
        { id: 'c12', lat: 28.6692, lng: 77.4538, type: 'pollution', category: 'air', status: 'polluted', title: 'Ghaziabad, UP', description: 'Very poor industrial smoke and landfill pressure.', severity: 'High', pollutionType: 'Industrial Smoke', remediationSuggestion: 'Electrostatic precipitators for factories.' },
        { id: 'c13', lat: 30.9010, lng: 75.8573, type: 'pollution', category: 'water', status: 'polluted', title: 'Ludhiana, PB', description: 'Textile dyeing and agricultural waste.', severity: 'High', pollutionType: 'Dyeing Effluents', remediationSuggestion: 'CETPs for textile clusters.' },
        { id: 'c14', lat: 28.4089, lng: 77.3178, type: 'pollution', category: 'air', status: 'polluted', title: 'Faridabad, HR', description: 'Very poor air; industrial/construction dust.', severity: 'High', pollutionType: 'Coal/Dust', remediationSuggestion: 'Anti-smog guns and dust suppression.' },
        { id: 'c15', lat: 25.3176, lng: 82.9739, type: 'pollution', category: 'water', status: 'polluted', title: 'Varanasi, UP', description: 'Ganga microplastics and religious waste.', severity: 'High', pollutionType: 'Religious Waste', remediationSuggestion: 'Eco-friendly disposal zones.' },
        { id: 'c16', lat: 23.7957, lng: 86.4304, type: 'pollution', category: 'air', status: 'polluted', title: 'Dhanbad, JH', description: 'Poor coal dust and mining overburden.', severity: 'High', pollutionType: 'Coal Dust', remediationSuggestion: 'Reclamation of mining sites.' },
        { id: 'c17', lat: 21.2514, lng: 81.6296, type: 'pollution', category: 'land', status: 'polluted', title: 'Raipur, CT', description: 'Mining runoff and industrial slag.', severity: 'High', pollutionType: 'Slag/Runoff', remediationSuggestion: 'Stabilization of slag heaps.' },
        { id: 'c18', lat: 28.4595, lng: 77.0266, type: 'pollution', category: 'air', status: 'polluted', title: 'Gurugram, HR', description: 'Very poor air; construction dust and water depletion.', severity: 'High', pollutionType: 'Construction', remediationSuggestion: 'Rainwater harvesting and green nets.' },
        { id: 'c19', lat: 28.4744, lng: 77.5040, type: 'pollution', category: 'air', status: 'polluted', title: 'Noida, UP', description: 'Very poor industrial/construction dust.', severity: 'High', pollutionType: 'Dust', remediationSuggestion: 'Paving unpaved roads.' },
        { id: 'c20', lat: 27.1500, lng: 78.3900, type: 'pollution', category: 'air', status: 'polluted', title: 'Firozabad, UP', description: 'Glass industry smoke impact.', severity: 'High', pollutionType: 'Glass Smoke', remediationSuggestion: 'Transition to gas-based kilns.' },
        { id: 'c21', lat: 28.6900, lng: 77.2900, type: 'pollution', category: 'land', status: 'polluted', title: 'Loni, UP', description: 'Poor industrial and urban waste.', severity: 'High', pollutionType: 'Urban Waste', remediationSuggestion: 'Waste-to-energy plants.' },
        { id: 'c22', lat: 24.7900, lng: 85.0000, type: 'pollution', category: 'water', status: 'polluted', title: 'Gaya, BR', description: 'Phalgu river silt and religious waste.', severity: 'High', pollutionType: 'Siltation', remediationSuggestion: 'De-silting projects.' }
      ];

      const natureData: BaseSpot[] = [
        // Safe/Satisfactory Cities (Green Nature Spots)
        { id: 's1', lat: 12.9716, lng: 77.5946, type: 'nature', category: 'nature', status: 'safe', title: 'Bengaluru, KA', description: 'Satisfactory status; lake restoration priority.' },
        { id: 's2', lat: 21.1702, lng: 72.8311, type: 'nature', category: 'water', status: 'safe', title: 'Surat, GJ', description: 'Satisfactory; Tapi river waste management.' },
        { id: 's3', lat: 18.5204, lng: 73.8567, type: 'nature', category: 'land', status: 'safe', title: 'Pune, MH', description: 'Satisfactory; urban litter management.' },
        { id: 's4', lat: 21.1458, lng: 79.0882, type: 'nature', category: 'nature', status: 'safe', title: 'Nagpur, MH', description: 'Satisfactory; mining dust control.' },
        { id: 's5', lat: 22.7196, lng: 75.8577, type: 'nature', category: 'land', status: 'safe', title: 'Indore, MP', description: 'Cleanest city; managed river discharge.' },
        { id: 's6', lat: 19.9975, lng: 73.7898, type: 'nature', category: 'nature', status: 'safe', title: 'Nashik, MH', description: 'Satisfactory Godavari pollution control.' },
        { id: 's7', lat: 34.0837, lng: 74.7973, type: 'nature', category: 'nature', status: 'safe', title: 'Srinagar, JK', description: 'Satisfactory Dal Lake conservation.' },
        { id: 's8', lat: 30.7333, lng: 76.7794, type: 'nature', category: 'nature', status: 'safe', title: 'Chandigarh, CH', description: 'Satisfactory; best-managed urban zone.' },
        { id: 's9', lat: 9.9312, lng: 76.2673, type: 'nature', category: 'nature', status: 'safe', title: 'Kochi, KL', description: 'Good; proactive backwater sewage management.' },
        { id: 's10', lat: 30.3165, lng: 78.0322, type: 'nature', category: 'nature', status: 'safe', title: 'Dehradun, UK', description: 'Satisfactory river plastic management.' },
        { id: 's11', lat: 12.9141, lng: 74.8560, type: 'nature', category: 'nature', status: 'safe', title: 'Mangaluru, KA', description: 'Good marine plastic management.' }
      ];

      setReports([...researchData, ...userReportList]);
      setNatureSpots(natureData);
      setLoading(false);
    });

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
