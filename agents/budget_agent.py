from database import get_connection

def generate_budget(salary):
    """
    Applies the 50/30/20 budget rule to the given salary.
    Stores the result in the Budget table, splitting 'wants' (30%)
    evenly across food, travel, and shopping columns.
    Returns the needs, wants, and savings breakdown.
    """
    needs = 0.5 * salary
    wants = 0.3 * salary
    savings = 0.2 * salary
    
    # Wants are split evenly across food, travel, and shopping for storage
    wants_split = wants / 3.0
    
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO Budget (salary, food, travel, shopping, savings)
            VALUES (?, ?, ?, ?, ?)
            """,
            (salary, wants_split, wants_split, wants_split, savings)
        )
        conn.commit()
    finally:
        conn.close()
        
    return {
        "needs": float(needs),
        "wants": float(wants),
        "savings": float(savings)
    }
