from datetime import timedelta
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from app.core.db import db
from app.core.auth import (
    verify_password,
    get_password_hash,
    create_access_token,
    get_current_user,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

router = APIRouter(prefix="/users", tags=["Users"])

# ----------- Schemas -----------
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    expires_in: int
    user: dict

# ----------- Routes -----------

@router.post("/register")
async def register_user(user: UserCreate):
    """Register a new user"""
    # Check if email already exists
    exists = await db.pool.fetchrow("SELECT * FROM users WHERE email=$1", user.email)
    if exists:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = get_password_hash(user.password)

    query = """
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, created_at;
    """
    # Map frontend `username` → database `name`
    new_user = await db.pool.fetchrow(query, user.username, user.email, hashed_pw)

    # Generate JWT token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(new_user["id"])},
        expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": dict(new_user)
    }

@router.post("/login", response_model=Token)
async def login_user(user: UserLogin):
    """Login existing user"""
    record = await db.pool.fetchrow("SELECT * FROM users WHERE email=$1", user.email)
    if not record or not verify_password(user.password, record["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Generate JWT token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(record["id"])},
        expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": {
            "id": record["id"],
            "name": record["name"],
            "email": record["email"]
        }
    }

@router.get("/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return current_user
