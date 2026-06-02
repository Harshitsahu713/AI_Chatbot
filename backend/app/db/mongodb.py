import logging
# pyrefly: ignore [missing-import]
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

logger = logging.getLogger(__name__)

mongodb_client: AsyncIOMotorClient = None
database = None


async def connect_to_mongo():
    global mongodb_client, database
    try:
        mongodb_client = AsyncIOMotorClient(settings.MONGO_URI, serverSelectionTimeoutMS=1000)
        database = mongodb_client[settings.MONGO_DB_NAME]
        await mongodb_client.admin.command("ping")
        logger.info(f"connected to mongodb: {settings.MONGO_DB_NAME}")
    except Exception as e:
        logger.error(f"mongodb connection failed: {e}")
        # app still works without mongodb, just no persistent memory


async def close_mongo_connection():
    global mongodb_client
    if mongodb_client:
        mongodb_client.close()
        logger.info("mongodb connection closed")


def get_database():
    return database


def get_conversations_collection():
    if database is None:
        return None
    return database["conversations"]


def get_sessions_collection():
    if database is None:
        return None
    return database["sessions"]
