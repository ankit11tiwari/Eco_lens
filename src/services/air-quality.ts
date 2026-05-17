
'use server';

/**
 * Service to fetch real-time localized environmental tracking from the Google Air Quality API.
 */

export interface AirQualityData {
  aqi: number;
  pm25: number;
  no2: number;
  status: string;
}

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_AIR_QUALITY_API_KEY;

export async function fetchAirQuality(lat: number, lng: number): Promise<AirQualityData> {
  if (!API_KEY || API_KEY === 'fake-api-key') {
    return getSimulatedAirQuality(lat, lng);
  }

  const url = `https://airquality.googleapis.com/v1/currentConditions:lookup?key=${API_KEY}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: { latitude: lat, longitude: lng },
        extraComputations: ["POLLUTANT_ADDITIONAL_INFO"]
      })
    });

    if (!response.ok) {
      console.warn(`AQI fallback triggered due to response code: ${response.status}`);
      return getSimulatedAirQuality(lat, lng);
    }

    const data = await response.json();
    const index = data.indexes?.[0];
    const pollutants = data.pollutants || [];
    
    const pm25 = pollutants.find((p: any) => p.code === 'pm25')?.concentration?.value || 0;
    const no2 = pollutants.find((p: any) => p.code === 'no2')?.concentration?.value || 0;

    return {
      aqi: index?.aqi ?? 120,
      pm25: Math.round(pm25),
      no2: Math.round(no2),
      status: index?.category || 'Moderate'
    };
  } catch (error) {
    console.error("Air Quality API Fetch Error:", error);
    return getSimulatedAirQuality(lat, lng);
  }
}

/**
 * Geographically-aware simulation of Indian air quality trends as fallback.
 */
function getSimulatedAirQuality(lat: number, lng: number): AirQualityData {
  const isIndoGangetic = lat > 23 && lat < 31 && lng > 74 && lng < 88;
  const isHimalayan = lat > 30;
  const isCoast = (lng < 74 || lng > 84) && lat < 22;

  let baseAqi = 60; 
  if (isIndoGangetic) baseAqi = 210;
  else if (isHimalayan) baseAqi = 25;
  else if (isCoast) baseAqi = 95;

  const aqi = baseAqi + Math.floor(Math.random() * 20);
  
  let status = "Good";
  if (aqi > 200) status = "Poor";
  else if (aqi > 150) status = "Unhealthy";
  else if (aqi > 100) status = "Moderate";
  else if (aqi > 50) status = "Satisfactory";

  return {
    aqi,
    pm25: Math.floor(aqi * 0.7),
    no2: Math.floor(aqi * 0.15),
    status
  };
}
