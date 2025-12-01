
import asyncpg
import os
from fastapi import FastAPI
from dotenv import load_dotenv  # ✅ Import dotenv

# ✅ Load environment variables from .env file
load_dotenv()

# ✅ Read variables
db_user = os.getenv("DATABASE_USER", "")
db_password = os.getenv("DATABASE_PASSWORD", "")
db_host = os.getenv("DATABASE_HOST", "localhost")
db_port = os.getenv("DATABASE_PORT", "5432")
db_name = os.getenv("DATABASE_NAME", "brain_db")

DB_URL = os.getenv(
    "DATABASE_URL",
    f"postgresql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"
)

class Database:
    pool: asyncpg.Pool = None

db = Database()

async def connect_to_db():
    print("🔍 DB_URL being used:", DB_URL)  # ✅ Debug print
    db.pool = await asyncpg.create_pool(dsn=DB_URL, min_size=1, max_size=5)
    print("✅ Database connected")

async def disconnect_from_db():
    await db.pool.close()
    print("🔌 Database disconnected")
