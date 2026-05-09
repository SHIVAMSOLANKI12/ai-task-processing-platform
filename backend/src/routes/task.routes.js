import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { validateTaskCreate } from "../middleware/validator.middleware.js";
import { 
    createTask, 
    getAllTasks, 
    getTaskById, 
    deleteTask 
} from "../controllers/task.controller.js";

const router = Router();

// Secure all task routes
router.use(verifyJWT);

router.route("/")
    .post(validateTaskCreate, createTask)
    .get(getAllTasks);

router.route("/:id")
    .get(getTaskById)
    .delete(deleteTask);

export default router;
