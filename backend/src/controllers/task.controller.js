import taskService from "../services/task.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createTask = asyncHandler(async (req, res) => {
    const task = await taskService.createTask(req.user._id, req.body);
    
    return res
        .status(201)
        .json(new ApiResponse(201, task, "Task created and queued successfully"));
});

const getAllTasks = asyncHandler(async (req, res) => {
    const { page, limit, status } = req.query;
    const result = await taskService.getAllTasks(req.user._id, { page, limit, status });
    
    return res
        .status(200)
        .json(new ApiResponse(200, result, "Tasks retrieved successfully"));
});

const getTaskById = asyncHandler(async (req, res) => {
    const task = await taskService.getTaskById(req.user._id, req.params.id);
    
    return res
        .status(200)
        .json(new ApiResponse(200, task, "Task retrieved successfully"));
});

const deleteTask = asyncHandler(async (req, res) => {
    await taskService.deleteTask(req.user._id, req.params.id);
    
    return res
        .status(200)
        .json(new ApiResponse(200, null, "Task deleted successfully"));
});

export { createTask, getAllTasks, getTaskById, deleteTask };
