
import pandas as pd
from sqlalchemy import create_url, create_engine
import os

def export_pollution_data_to_df():
    """
    Data Scientist Snippet: Pulling Indian Pollution Repository into ML Pipelines.
    """
    # Load credentials from environment
    DB_USER = os.getenv('DB_USER', 'postgres')
    DB_PASS = os.getenv('DB_PASS', 'password')
    DB_HOST = os.getenv('DB_HOST', 'localhost')
    DB_PORT = os.getenv('DB_PORT', '5432')
    DB_NAME = os.getenv('DB_NAME', 'ecolens_db')

    # Construct SQLAlchemy Connection
    conn_str = f"postgresql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    engine = create_engine(conn_str)

    # High-level query for Feature Engineering
    query = """
    SELECT 
        location_name, 
        location_type, 
        state, 
        aqi, 
        pm25, 
        water_ph, 
        water_tds, 
        plastic_waste_pct, 
        heavy_metals_presence
    FROM indian_pollution_data
    WHERE aqi > 0
    ORDER BY aqi DESC;
    """

    try:
        df = pd.read_sql(query, engine)
        print("Dataset loaded successfully for analysis.")
        print(df.head())
        
        # Example: Correlation Analysis
        correlation = df[['aqi', 'pm25', 'water_tds', 'plastic_waste_pct']].corr()
        print("\nRegional Correlation Matrix:")
        print(correlation)
        
        return df
    except Exception as e:
        print(f"Database extraction failed: {e}")
        return None

if __name__ == "__main__":
    export_pollution_data_to_df()
