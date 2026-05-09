import { Task } from "../models/task.model.js";
import { ApiError } from "../utils/ApiError.js";
import { addTaskToQueue } from "../queues/task.queue.js";

class TaskService {
    /**
     * @description Create a new task and prepare it for queueing
     */
    async createTask(userId, taskData) {
        const task = await Task.create({
            userId,
            ...taskData,
        });

        if (!task) {
            throw new ApiError(500, "Failed to create task");
        }

        // Push task to BullMQ for background processing
        await addTaskToQueue(task);

        return task;
    }

    /**
     * @description Get tasks for a user with pagination and filtering
     */
    async getAllTasks(userId, { page = 1, limit = 10, status }) {
        const query = { userId };
        
        if (status) {
            query.status = status;
        }

        const skip = (page - 1) * limit;

        const tasks = await Task.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Task.countDocuments(query);

        return {
            tasks,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * @description Get a single task by ID
     */
    async getTaskById(userId, taskId) {
        const task = await Task.findOne({ _id: taskId, userId });
        
        if (!task) {
            throw new ApiError(404, "Task not found");
        }

        return task;
    }

    /**
     * @description Delete a task
     */
    async deleteTask(userId, taskId) {
        const task = await Task.findOneAndDelete({ _id: taskId, userId });
        
        if (!task) {
            throw new ApiError(404, "Task not found or already deleted");
        }

        return task;
    }
}

export default new TaskService();
