
from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.core.db import db
from loguru import logger
import os

# JWT Configuration
SECRET_KEY = os.getenv("SECRET_KEY", "")  # this is the secret key for the JWT token, change this in production!
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 1 day

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Bearer token scheme
security = HTTPBearer()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash a password"""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create a JWT access token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current user from JWT token"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id_string: str = payload.get("sub")
        if user_id_string is None:
            logger.error(f"User ID is None")
            raise credentials_exception
        user_id = int(user_id_string)
    except JWTError:
        logger.error(f"JWTError: {JWTError}")
        raise credentials_exception
    
    # Get user from database
    user = await db.pool.fetchrow("SELECT id, name, email FROM users WHERE id = $1", user_id)
    if user is None:
        raise credentials_exception
    
    return dict(user)

# Optional: Create a dependency for getting current user ID only
async def get_current_user_id(current_user: dict = Depends(get_current_user)) -> int:
    """Get current user ID from token"""
    return current_user["id"] 