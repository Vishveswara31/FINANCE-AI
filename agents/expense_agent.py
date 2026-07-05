import datetime
from database import get_connection

def add_expense(amount, category, description):
    """
    Inserts a new row into the Transactions table with today's date,
    calculates total spending for today and the current month, and returns a summary dict.
    """
    today_date = datetime.date.today().isoformat()
    current_month = datetime.date.today().strftime('%Y-%m')
    
    conn = get_connection()
    try:
        cursor = conn.cursor()
        
        # 1. Insert new row into the Transactions table
        cursor.execute(
            "INSERT INTO Transactions (date, amount, category, description) VALUES (?, ?, ?, ?)",
            (today_date, amount, category, description)
        )
        conn.commit()
        
        # 2. Calculate total spending for today (sum of amount where date = today)
        cursor.execute(
            "SELECT SUM(amount) FROM Transactions WHERE date = ?",
            (today_date,)
        )
        today_row = cursor.fetchone()
        today_total = today_row[0] if today_row and today_row[0] is not None else 0.0
        
        # 3. Calculate total spending for the current month (sum of amount where date starts with YYYY-MM)
        cursor.execute(
            "SELECT SUM(amount) FROM Transactions WHERE date LIKE ?",
            (f"{current_month}-%",)
        )
        month_row = cursor.fetchone()
        month_total = month_row[0] if month_row and month_row[0] is not None else 0.0
        
        return {
            "status": "Saved",
            "today": float(today_total),
            "month": float(month_total)
        }
    finally:
        conn.close()
