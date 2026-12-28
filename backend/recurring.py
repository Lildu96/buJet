import sqlite3
from datetime import date
from backend.database import DB_PATH, get_pay_period, get_recurring_payment_date

def process_recurring_transactions():
    today = date.today()
    period_start, period_end = get_pay_period()

    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()
    cursor.execute("BEGIN IMMEDIATE")

    cursor.execute(
        """
        SELECT
            id,
            day_of_month,
            description,
            amount,
            type,
            account_id,
            category_id
        FROM recurring_transactions
        WHERE active = 1
        """
    )
    recurring_rows = cursor.fetchall()

    for row in recurring_rows:
        recurring_id=row[0]
        day_of_month=row[1]
        description=row[2]
        amount=row[3]
        transaction_type=row[4]
        account_id=row[5]
        category_id=row[6]

        due_date = get_recurring_payment_date(
            day_of_month, period_start, period_end
        )

        if transaction_type == "income" and today.isoformat() < due_date:
            continue

        cursor.execute(
            """
            SELECT id
            FROM transactions
            WHERE recurring_transaction_id = ?
            AND date >= ?
            AND date < ?
            """,
            (
                recurring_id, 
                period_start,
                period_end
            )
        )
        existing_transaction = cursor.fetchone()

        if existing_transaction:
            continue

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
                due_date,
                description,
                amount,
                transaction_type,
                account_id,
                category_id,
                recurring_id
            )
        )

    connection.commit()
    connection.close()

if __name__ == "__main__":
    process_recurring_transactions()