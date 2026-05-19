
-- ECO-LENS AI: NATIONAL ENVIRONMENTAL REPOSITORY SCHEMA
-- Targeted at Analyzing Societies, Towns, and Villages across India

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS indian_pollution_data (
    location_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_type VARCHAR(50) NOT NULL, -- 'Society', 'Town', 'Village'
    location_name VARCHAR(255) NOT NULL,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    
    -- Air Quality Indicators
    aqi INTEGER CHECK (aqi >= 0),
    pm25 NUMERIC(6,2),
    pm10 NUMERIC(6,2),
    
    -- Water Quality Parameters
    water_ph NUMERIC(3,1) CHECK (water_ph >= 0 AND water_ph <= 14),
    water_dissolved_oxygen NUMERIC(5,2), -- mg/L
    water_tds INTEGER, -- Total Dissolved Solids (mg/L)
    
    -- Land/Waste Management
    waste_generated_per_month_kg NUMERIC(12,2),
    plastic_waste_pct NUMERIC(5,2),
    heavy_metals_presence BOOLEAN DEFAULT FALSE,
    
    metadata JSONB, -- For additional sensor data or AI confidence scores
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for spatial/regional auditing
CREATE INDEX idx_location_regional ON indian_pollution_data (state, district, location_type);

-- SEED DATA GENERATION: Diverse Representative Profiles
INSERT INTO indian_pollution_data 
(location_type, location_name, district, state, aqi, pm25, pm10, water_ph, water_dissolved_oxygen, water_tds, waste_generated_per_month_kg, plastic_waste_pct, heavy_metals_presence)
VALUES
-- High Pollution Urban Society (NCR)
('Society', 'DLF Phase 3', 'Gurugram', 'Haryana', 380, 245.5, 310.2, 7.8, 4.2, 850, 45000, 28.5, FALSE),

-- Clean Ecological Village (Meghalaya)
('Village', 'Mawlynnong', 'East Khasi Hills', 'Meghalaya', 22, 8.4, 12.1, 7.1, 9.8, 45, 1200, 0.5, FALSE),

-- Heavy Mining Zone (Jharkhand)
('Town', 'Jharia', 'Dhanbad', 'Jharkhand', 420, 310.0, 480.0, 5.2, 2.1, 1200, 85000, 12.0, TRUE),

-- Industrial Ship-breaking Zone (Gujarat)
('Town', 'Alang', 'Bhavnagar', 'Gujarat', 180, 95.2, 140.5, 6.4, 3.8, 2500, 150000, 15.0, TRUE),

-- Water-Logged Pristine Village (Kerala)
('Village', 'Kuttanad', 'Alappuzha', 'Kerala', 35, 12.5, 20.4, 6.8, 8.2, 110, 2500, 4.2, FALSE),

-- IT Hub Society with E-waste pressure (Bengaluru)
('Society', 'Mahadevapura Hub', 'Bengaluru', 'Karnataka', 145, 65.4, 88.2, 7.4, 5.5, 420, 62000, 18.0, TRUE),

-- Chemical Industrial Town (Gujarat)
('Town', 'Vapi', 'Valsad', 'Gujarat', 210, 110.5, 165.0, 4.8, 1.5, 3200, 98000, 22.0, TRUE),

-- Residential Coastal Society (Navi Mumbai)
('Society', 'Panvel Greens', 'Raigad', 'Maharashtra', 95, 42.1, 58.4, 7.9, 6.2, 650, 28000, 14.5, FALSE),

-- Mining/Slag Zone (Odisha)
('Town', 'Sukinda', 'Jajpur', 'Odisha', 190, 88.4, 130.2, 5.5, 3.2, 1800, 120000, 8.0, TRUE),

-- Remote Clean Village (Ladakh)
('Village', 'Zanskar Range', 'Kargil', 'Ladakh', 15, 4.2, 7.5, 7.2, 10.5, 35, 450, 0.1, FALSE);
