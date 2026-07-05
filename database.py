import sqlite3
import os

# Resolve the absolute path to finance.db in the database/ folder
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'database', 'finance.db')

def get_connection():
    """Returns a sqlite3 connection with row_factory set to sqlite3.Row."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Creates the database file and all three tables if they don't already exist."""
    # Ensure the database directory exists
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    
    conn = get_connection()
    cursor = conn.cursor()
    
    # 1. Create Transactions table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS Transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT,
            amount REAL,
            category TEXT,
            description TEXT
        )
    ''')
    
    # 2. Create Budget table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS Budget (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            salary REAL,
            food REAL,
            travel REAL,
            shopping REAL,
            savings REAL
        )
    ''')
    
    # 3. Create Investment table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS Investment (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            company TEXT,
            recommendation TEXT,
            risk TEXT,
            expected_return TEXT
        )
    ''')
    
    conn.commit()
    conn.close()

