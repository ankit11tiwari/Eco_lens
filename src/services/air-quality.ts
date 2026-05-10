
'use client';

/**
 * Service to fetch air quality data from the Google Air Quality API.
 * Uses the provided API Key for authenticated requests.
 */

export interface AirQualityData {
  aqi: number;
  pm25: number;
  no2: number;
  status: string;
}

const GOOGLE_CLOUD_API_KEY = 'AIzaSyBXECSbgc6tdTLrbv3iAoYR1Q_7Lxw-nQ4';

export async function fetchAirQuality(lat: number, lng: number): Promise<AirQualityData> {
  try {
    const url = `https://airquality.googleapis.com/v1/currentConditions:lookup?key=${GOOGLE_CLOUD_API_KEY}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: { latitude: lat, longitude: lng },
        extraComputations: ["POLLUTANT_ADDITIONAL_INFO"]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      // Log the error for debugging but return a default object to prevent UI crash
      console.warn('Air Quality API Error:', response.status, errorText);
      return { aqi: 0, pm25: 0, no2: 0, status: 'Service Unavailable' };
    }

    const data = await response.json();
    
    // Extract AQI and specific pollutants (PM2.5 and NO2)
    const index = data.indexes?.[0];
    const pollutants = data.pollutants || [];
    
    const pm25 = pollutants.find((p: any) => p.code === 'pm25')?.concentration?.value || 0;
    const no2 = pollutants.find((p: any) => p.code === 'no2')?.concentration?.value || 0;

    return {
      aqi: index?.aqi || 0,
      pm25: Math.round(pm25),
      no2: Math.round(no2),
      status: index?.category || 'Moderate'
    };
  } catch (error) {
    // Fail silently with default data to maintain map functionality
    console.error('Network error fetching Air Quality:', error);
    return { aqi: 0, pm25: 0, no2: 0, status: 'N/A' };
  }
}
