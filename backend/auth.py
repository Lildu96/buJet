from fastapi import Request, HTTPException
from backend.database import get_or_create_user

def get_current_user(request:Request):
    authentik_uid = request.headers.get("X-Authentik-Uid")
    username = request.headers.get("X-Authentik-Username")

    if not authentik_uid or not username:
        raise HTTPException(
            status_code=401,
            detail= "Authentication Required"
        )

    user_id = get_or_create_user(authentik_uid, username)
    return user_id