import jwt, os, ssl
from functools import lru_cache

AUTHENTIK_ISSUER = os.getenv("AUTHENTIK_ISSUER")
AUTHENTIK_CLIENT_ID = os.getenv("AUTHENTIK_CLIENT_ID")
AUTHENTIK_JWKS_URL = os.getenv("AUTHENTIK_JWKS_URL")
AUTHENTIK_CA_FILE = os.getenv("AUTHENTIK_CA_FILE")

@lru_cache(maxsize=1)

def get_jwks_client():
    if not AUTHENTIK_ISSUER or not AUTHENTIK_CLIENT_ID or not AUTHENTIK_JWKS_URL or not AUTHENTIK_CA_FILE :
        raise RuntimeError("Authentik configuration is missing")

    ssl_context = ssl.create_default_context(cafile=AUTHENTIK_CA_FILE)
    jwks_client = jwt.PyJWKClient(
        AUTHENTIK_JWKS_URL, 
        ssl_context=ssl_context, 
        timeout=5
    )

    return jwks_client

def validate_access_token(token: str):
    jwks_client = get_jwks_client()
    signing_key = jwks_client.get_signing_key_from_jwt(token)
    claims = jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],
        audience=AUTHENTIK_CLIENT_ID,
        issuer=AUTHENTIK_ISSUER,
        options={"require": ["exp", "iss", "aud", "sub", "scope"]}
    )
    scopes = claims["scope"].split()

    if "openid" not in scopes or "profile" not in scopes:
        raise jwt.InvalidTokenError("Missing required scopes")

    return claims