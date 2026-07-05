import json
import os
from database import get_connection

# Resolve path to data/companies.json relative to this file's directory
JSON_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'companies.json')

def get_recommendation(company):
    """
    Loads sample companies from data/companies.json, performs a case-insensitive
    lookup for the given company, logs queries to the Investment table if found,
    and returns investment recommendations.
    """
    if not os.path.exists(JSON_PATH):
        return {"error": f"Configuration file missing: {os.path.basename(JSON_PATH)}"}
        
    try:
        with open(JSON_PATH, 'r') as f:
            data = json.load(f)
    except Exception as e:
        return {"error": f"Error reading companies data: {str(e)}"}
        
    # Map all keys to uppercase for a robust case-insensitive lookup
    companies_map = {k.strip().upper(): (k, v) for k, v in data.items()}
    
    search_key = str(company).strip().upper()
    if search_key not in companies_map:
        return {"error": f"Company '{company}' not found in database"}
        
    original_name, info = companies_map[search_key]
    
    # Log the successful query into the Investment table
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO Investment (company, recommendation, risk, expected_return)
            VALUES (?, ?, ?, ?)
            """,
            (original_name, info["recommendation"], info["risk"], info["return"])
        )
        conn.commit()
    finally:
        conn.close()
        
    return {
        "risk": info["risk"],
        "recommendation": info["recommendation"]
    }
