import { Queue, QueueEvents } from "bullmq";
import IORedis from "ioredis";

const redisConnection = new IORedis({
    host: process.env.REDIS_HOST || "localhost",
    port: process.env.REDIS_PORT || 6379,
    maxRetriesPerRequest: null, // Required for BullMQ
});

const TASK_QUEUE_NAME = "task-queue";

/**
 * @description Initialize Task Queue
 */
export const taskQueue = new Queue(TASK_QUEUE_NAME, {
    connection: redisConnection,
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: "exponential",
            delay: 1000,
        },
        removeOnComplete: true,
        removeOnFail: false,
    },
});

/**
 * @description Helper to add task to queue
 */
export const addTaskToQueue = async (task) => {
    try {
        await taskQueue.add(
            "process-task",
            {
                taskId: task._id,
                type: task.type,
                inputText: task.inputText,
            },
            {
                jobId: task._id.toString(), // Use Mongo ID as Job ID to avoid duplicates
            }
        );
        console.log(`[BullMQ] Task ${task._id} successfully added to queue`);
    } catch (error) {
        console.error(`[BullMQ] Failed to add task ${task._id} to queue:`, error);
        // In a real production app, you might want to mark the task as 'failed' in DB here
    }
};

// Queue Events for logging
const queueEvents = new QueueEvents(TASK_QUEUE_NAME, { connection: redisConnection });

queueEvents.on("completed", ({ jobId }) => {
    console.log(`[BullMQ] Job ${jobId} completed`);
});

queueEvents.on("failed", ({ jobId, failedReason }) => {
    console.error(`[BullMQ] Job ${jobId} failed: ${failedReason}`);
});
