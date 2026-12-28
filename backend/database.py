import sqlite3
import json
from pathlib import Path
from datetime import date, timedelta
from calendar import monthrange

LIBRARY_PATH = Path(__file__).parent.parent / "shared" / "data" / "library.json"

DB_PATH = Path(__file__).parent / "data" / "budget.db"

def load_library():
    with open(LIBRARY_PATH, "r") as file:
        return json.load(file)

def init_budget_db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            authentik_uid TEXT NOT NULL UNIQUE,
            username TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            user_id INTEGER NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id),
            UNIQUE(user_id, name)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            description TEXT,
            amount REAL NOT NULL,
            type TEXT NOT NULL,
            account_id INTEGER NOT NULL,
            category_id INTEGER NOT NULL,
            recurring_transaction_id INTEGER,
            FOREIGN KEY (recurring_transaction_id) REFERENCES recurring_transactions(id),
            FOREIGN KEY (account_id) REFERENCES accounts(id),
            FOREIGN KEY (category_id) REFERENCES categories(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS recurring_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            day_of_month NOT NULL,
            description TEXT,
            amount REAL NOT NULL,
            type TEXT NOT NULL,
            account_id INTEGER NOT NULL,
            category_id INTEGER NOT NULL,
            active INTEGER NOT NULL DEFAULT 1,
            FOREIGN KEY (account_id) REFERENCES accounts(id),
            FOREIGN KEY (category_id) REFERENCES categories(id)
        )
    """)

    
    with open(LIBRARY_PATH, "r") as file:
        library =json.load(file)

    categories = set(library["expenseCategories"] + library["incomeCategories"])

    for category in categories:
        cursor.execute(
            "INSERT OR IGNORE INTO categories (name) VALUES (?)",
            (category,)
        )

    connection.commit()
    connection.close()

def get_or_create_user(authentik_uid, username):
    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute(
        "INSERT OR IGNORE INTO users (authentik_uid, username) VALUES (?, ?)",
        (authentik_uid, username)
    )

    cursor.execute(
        "SELECT id FROM users WHERE authentik_uid = ?",
        (authentik_uid, )
    )
    user = cursor.fetchone()
    user_id = user[0]

    connection.commit()
    connection.close()

    return user_id

def add_transaction(date, description, amount, transaction_type, account_name, category_name, user_id, recurring_transaction_id=None):
    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute(
        "SELECT id FROM accounts WHERE name = ? AND user_id = ?",
        (account_name, user_id)
    )
    account = cursor.fetchone()
    if account is None:
        connection.close()
        raise ValueError("Account not found")
    account_id = account[0]
    
    cursor.execute(
        "SELECT id FROM categories WHERE name = ?",
        (category_name,)
    )
    categories = cursor.fetchone()
    category_id = categories[0]

    cursor.execute(
        """
        INSERT INTO transactions (
            date,
            description,
            amount,
            type,
            account_id,
            category_id,
            recurring_transaction_id
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            date,
            description,
            amount,
            transaction_type,
            account_id,
            category_id,
            recurring_transaction_id
        )
    )

    connection.commit()
    connection.close()

def add_recurring_transaction(day_of_month, description, amount, transaction_type, account_name, category_name, user_id, payment_date=None):
    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute(
            "SELECT id FROM accounts WHERE name = ? AND user_id = ?",
            (account_name, user_id)
        )
    account = cursor.fetchone()
    if account is None:
        connection.close()
        raise ValueError("Account not found")
    account_id = account[0]
    
    cursor.execute(
        "SELECT id FROM categories WHERE name = ?",
        (category_name,)
    )
    categories = cursor.fetchone()
    category_id = categories[0]

    cursor.execute(
        """
        INSERT INTO recurring_transactions (
            day_of_month,
            description,
            amount,
            type,
            account_id,
            category_id
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            day_of_month,
            description,
            amount,
            transaction_type,
            account_id,
            category_id
        )
    )

    recurring_id = cursor.lastrowid

    if payment_date is not None:
        cursor.execute(
            """
            INSERT INTO transactions (
                date, description, amount, type,
                account_id, category_id, recurring_transaction_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payment_date, description, amount, transaction_type,
                account_id, category_id, recurring_id
            )
        )

    connection.commit()
    connection.close()

    return recurring_id



def reset_budget_data():
    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM transactions;"
    )

    connection.commit()
    connection.close()

def create_account(user_id, name):
    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()
    cursor.execute("PRAGMA foreign_keys = ON")

    cursor.execute(
        "INSERT INTO accounts (name, user_id) VALUES (?, ?)",
        (name, user_id)
    )

    connection.commit()
    connection.close()

def load_accounts(user_id):
    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute(
        "SELECT id, name FROM accounts WHERE user_id = ?",
        (user_id, )
    )
    accounts = cursor.fetchall()

    formatted_accounts = []

    for account in accounts:
        account_data = {
            "id": account[0],
            "name": account[1],
        }
        formatted_accounts.append(account_data)

    connection.close()
    return formatted_accounts

def get_pay_period():
    today = date.today()
    period_start = today.replace(day=26)

    if today < period_start:
        first_of_month = today.replace(day=1)
        previous_month = first_of_month - timedelta(days=1)
        period_start = previous_month.replace(day=26)

    if period_start.month == 12:
        period_end = date(period_start.year + 1, 1, 26)
    else:
        period_end = date(period_start.year, period_start.month + 1, 26)

    return period_start.isoformat(), period_end.isoformat()

def get_recurring_payment_date(day_of_month, period_start, period_end):
    start = date.fromisoformat(period_start)
    end = date.fromisoformat(period_end)

    if day_of_month >= start.day:
        payment_month = start
    else:
        payment_month = end

    days_in_month = monthrange(payment_month.year, payment_month.month)[1]
    payment_day = min(day_of_month, days_in_month)

    return payment_month.replace(day=payment_day).isoformat()

def load_overview_data(user_id):
    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    accounts = load_accounts(user_id)
    account_summaries = {}

    period_start, period_end = get_pay_period()

    # Fetch and calculate remaining amount for all accounts
    for account in accounts:
        account_id = account["id"]
        account_name = account["name"]

        cursor.execute(
            "SELECT SUM(amount) FROM transactions WHERE type = 'income' AND account_id = ?",
            (account_id,)
        )
        income = cursor.fetchone()[0] or 0

        cursor.execute(
            "SELECT SUM(amount) FROM transactions WHERE type ='expense' AND account_id = ?",
            (account_id,)
        )
        expense = cursor.fetchone()[0] or 0

        remaining = income - expense

        cursor.execute(
            """
            SELECT id, date, description, type, amount
            FROM transactions
            WHERE account_id = ?
            AND date >= ?
            AND date < ?
            ORDER BY date DESC, id DESC
            """,
            (account_id, period_start, period_end)
        )
        recent_transactions = cursor.fetchall()

        formatted_transactions = []

        for recent_transaction in recent_transactions:
            transaction_id, date, description, transaction_type, amount = recent_transaction

            transaction = {
                "transaction_id": transaction_id,
                "date": date,
                "description": description,
                "transaction_type": transaction_type,
                "amount": amount
            }

            formatted_transactions.append(transaction)

        account_summaries[account_name.lower()] = { 
            "income": income,
            "expense": expense,
            "remaining":  remaining,
            "formatted_transactions": formatted_transactions
        }
    
    connection.close()

    return {
        "accounts": account_summaries,
    }
