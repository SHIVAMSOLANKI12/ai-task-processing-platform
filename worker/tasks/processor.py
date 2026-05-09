import logging

logger = logging.getLogger("Worker.Processor")

def process_task(task_type, input_text):
    """
    Core logic for task transformations
    """
    try:
        if task_type == "uppercase":
            return input_text.upper()
        
        elif task_type == "lowercase":
            return input_text.lower()
        
        elif task_type == "reverse":
            return input_text[::-1]
        
        elif task_type == "word_count":
            return len(input_text.split())
        
        else:
            raise ValueError(f"Unknown task type: {task_type}")
            
    except Exception as e:
        logger.error(f"Error during transformation: {e}")
        raise e
