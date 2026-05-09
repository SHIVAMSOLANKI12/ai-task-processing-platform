import logging
from pymongo import MongoClient
from redis import Redis
from config.settings import settings

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("Worker")

# Database Clients
mongo_client = MongoClient(settings.MONGODB_URI)
db = mongo_client.get_database()
tasks_collection = db.get_collection("tasks")

redis_client = Redis(
    host=settings.REDIS_HOST,
    port=settings.REDIS_PORT,
    decode_responses=True
)

def get_db():
    return tasks_collection

def get_redis():
    return redis_client
