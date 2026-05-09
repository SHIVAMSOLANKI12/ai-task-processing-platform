import time
import json
import logging
from bson import ObjectId
from config.database import get_db, get_redis, logger
from config.settings import settings
from tasks.processor import process_task

db = get_db()
redis = get_redis()

# BullMQ naming convention
WAIT_LIST = f"bull:{settings.QUEUE_NAME}:wait"
ACTIVE_LIST = f"bull:{settings.QUEUE_NAME}:active"

def update_task_in_db(task_id, status, output_text=None):
    update_data = {"status": status}
    if output_text is not None:
        update_data["outputText"] = output_text
    
    db.update_one({"_id": ObjectId(task_id)}, {"$set": update_data})

def run_worker():
    logger.info(f"Worker started. Listening on queue: {settings.QUEUE_NAME}")
    
    while True:
        try:
            # 1. Fetch job from BullMQ wait list (Blocking pop)
            # BullMQ wait list contains job IDs
            job_data = redis.brpop(WAIT_LIST, timeout=5)
            
            if not job_data:
                continue
                
            job_id = job_data[1]
            logger.info(f"Picked up job: {job_id}")

            # 2. Get full job data from Redis hash
            job_key = f"bull:{settings.QUEUE_NAME}:{job_id}"
            raw_data = redis.hget(job_key, "data")
            
            if not raw_data:
                logger.warning(f"No data found for job {job_id}")
                continue

            data = json.loads(raw_data)
            task_id = data.get("taskId")
            task_type = data.get("type")
            input_text = data.get("inputText")

            # 3. Update status to 'running'
            update_task_in_db(task_id, "running")
            logger.info(f"Processing task {task_id} ({task_type})")

            # 4. Process Task
            try:
                result = process_task(task_type, input_text)
                
                # 5. Save output and mark as success
                update_task_in_db(task_id, "success", result)
                logger.info(f"Task {task_id} completed successfully")
                
            except Exception as e:
                # 6. Handle failure
                logger.error(f"Task {task_id} failed: {e}")
                update_task_in_db(task_id, "failed")

            # Note: In a full BullMQ implementation, you'd also move the job 
            # from 'active' to 'completed' list in Redis.

        except Exception as e:
            logger.error(f"Worker loop error: {e}")
            time.sleep(2)

if __name__ == "__main__":
    run_worker()
