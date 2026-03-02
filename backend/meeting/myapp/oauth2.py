from jose import JWTError, jwt
from datetime import datetime, timedelta
from fastapi import HTTPException, status
from myapp import schemas
from .config import settings

def create_token(emailid : str):
    expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    to_encode = {
        "emailid": emailid,
        "exp": expire,
        "type": "password_reset"
    }

    encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)
    return encoded_jwt

def verify_access_token(token: str, credentials_exception):
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=settings.algorithm)

        exp = payload.get("exp")
        if datetime.utcnow() > datetime.fromtimestamp(exp): # type: ignore
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f"Invalid reset link")

        emailid: str = payload.get("emailid") # type: ignore
        if emailid is None:
            raise credentials_exception
        
        token_data = emailid
    except JWTError:
        raise credentials_exception
    
    return token_data
    
def get_current_user(token: str):
    credentials_exception = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f"Could not validate credentials")

    return verify_access_token(token, credentials_exception)