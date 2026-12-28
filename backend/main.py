from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from backend.database import get_pay_period, get_recurring_payment_date, init_budget_db, add_transaction, add_recurring_transaction, load_library, reset_budget_data, load_overview_data, load_accounts, create_account
from backend.environment import is_development
from backend.recurring_validation import validate_recurring_day
from backend.auth import get_current_user
from datetime import date

app = FastAPI()

init_budget_db()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/library")
def get_library(user_id:int = Depends(get_current_user)):
    library = load_library()

    return library

@app.post("/reset-data")
def reset_data():
    if not is_development():
        raise HTTPException(
            status_code=403,
            detail="Data reset is disabled outside development"
        )

    reset_budget_data()

    return {
        "message": "Data reset succesfully"
    }

@app.post("/expenses")
def create_expense(
        expense_item: dict,
        user_id: int = Depends(get_current_user)
        ):
    validate_recurring_day(expense_item["recurring"], expense_item.get("dayOfMonth"))
    recurring_id=None

    if expense_item["recurring"]:
        period_start, period_end = get_pay_period()

        payment_date = get_recurring_payment_date(
            expense_item["dayOfMonth"],
            period_start,
            period_end
        )

        recurring_id=add_recurring_transaction(
            day_of_month=expense_item["dayOfMonth"],
            description=expense_item["description"],
            amount=expense_item["amount"],
            transaction_type="expense",
            account_name=expense_item["account"],
            category_name=expense_item["category"],
            user_id=user_id,
            payment_date=payment_date
            )
    else:
        add_transaction(
            date=expense_item["createdAt"],
            description=expense_item["description"],
            amount=expense_item["amount"],
            transaction_type="expense",
            recurring_transaction_id=recurring_id,
            account_name=expense_item["account"],
            category_name=expense_item["category"],
            user_id=user_id

        )

    return {
        "message": "Expense added"
    }

@app.post("/income")
def create_income(
        income_item: dict,
        user_id: int = Depends(get_current_user)
        ):
    validate_recurring_day(income_item["recurring"], income_item.get("dayOfMonth"))
    recurring_id=None

    if income_item["recurring"]:
        period_start, period_end = get_pay_period()
        
        payment_date = get_recurring_payment_date(
            income_item["dayOfMonth"],
            period_start,
            period_end
        )

        if payment_date > date.today().isoformat():
            payment_date = None

        recurring_id=add_recurring_transaction(
            day_of_month=income_item["dayOfMonth"],
            description="",
            amount=income_item["amount"],
            transaction_type="income",
            account_name=income_item["account"],
            category_name=income_item["category"],
            user_id=user_id,
            payment_date=payment_date
        )
    else:
        add_transaction(
            date=income_item["createdAt"],
            description="",
            amount=income_item["amount"],
            transaction_type="income",
            recurring_transaction_id=recurring_id,
            account_name=income_item["account"],
            category_name=income_item["category"],
            user_id=user_id
        )

    return {
        "message": "Income added"
    }

@app.get("/overview")
def get_overview(user_id:int = Depends(get_current_user)):
    overview = load_overview_data(user_id)

    return overview

@app.get("/accounts")
def get_accounts(user_id:int = Depends(get_current_user)):
    accounts = load_accounts(user_id)

    return accounts

# @app.post("/accounts")
# def create_user_accounts(account_name:dict, user_id:int = Depends(get_current_user)):
