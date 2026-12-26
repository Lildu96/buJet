from fastapi import Request, HTTPException
from backend.database import get_or_create_user
import jwt
from backend.oidc import validate_access_token

def get_current_user(request:Request):
    authorization = request.headers.get("Authorization")

    if authorization is not None:
        scheme, separator, token = authorization.partition(" ")
        if scheme.lower() != "bearer" or not token.strip() :
            raise HTTPException(
                status_code=401,
                detail="Invalid authorization header"
            )
        return get_token_user(token)

    authentik_uid = request.headers.get("X-Authentik-Uid")
    username = request.headers.get("X-Authentik-Username")

    if not authentik_uid or not username:
        raise HTTPException(
            status_code=401,
            detail= "Authentication Required"
        )

    user_id = get_or_create_user(authentik_uid, username)
    return user_id

def get_token_user(token:str):
    try :
        claims = validate_access_token(token)
    except (RuntimeError, OSError, jwt.PyJWKClientConnectionError):
        raise HTTPException(
            status_code=503,
            detail="Authentik's signing keys are unavailable or our backend config is missing"
        )
    except (jwt.InvalidTokenError, jwt.PyJWKClientError):
        raise HTTPException(
            status_code=401,
            detail="The supplied token is invalid, expired or otherwise rejected"
        )
    authentik_uid = claims.get("sub")
    username = claims.get("preferred_username")

    if not authentik_uid or not username :
        raise HTTPException(
            status_code=401,
            detail= "Missing user identity claims"
        )
    user_id = get_or_create_user(authentik_uid, username)

    return user_id