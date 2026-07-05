def check_fraud(amount, location, time, previous_location=None, transaction_count_today=0):
    """
    Scores and classifies the fraud risk of a transaction based on simple business rules.
    
    Scoring Rules:
    - Transaction amount > 50,000: +40 points
    - Transaction location differs from previous_location (if provided): +30 points
    - Transaction time falls between 00:00 and 05:00: +20 points
    - More than 1 transaction today (transaction_count_today > 1): +10 points
    
    Classification Levels:
    - 0 to 30: Safe
    - 31 to 70: Medium Risk
    - 71 to 100: High Risk
    """
    score = 0
    
    # 1. Amount Rule (+40 points if amount > 50,000)
    if amount > 50000:
        score += 40
        
    # 2. Location Mismatch Rule (+30 points if location != previous_location)
    if previous_location is not None and str(previous_location).strip() != "":
        if str(location).strip().lower() != str(previous_location).strip().lower():
            score += 30
            
    # 3. Night Transaction Rule (+20 points if transaction time is between 00:00 and 05:00)
    try:
        parts = time.split(':')
        hour = int(parts[0])
        minute = int(parts[1])
        # Covers 00:00 to 05:00 inclusive
        if (0 <= hour < 5) or (hour == 5 and minute == 0):
            score += 20
    except (ValueError, IndexError, AttributeError):
        # Fallback if time format parsing fails (route validation should prevent this)
        pass
        
    # 4. High Velocity Rule (+10 points if there was already another transaction today)
    if transaction_count_today > 1:
        score += 10
        
    # Classification
    if score <= 30:
        status = "Safe"
    elif score <= 70:
        status = "Medium Risk"
    else:
        status = "High Risk"
        
    return {
        "risk": score,
        "status": status
    }
