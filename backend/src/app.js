import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import { errorMiddleware } from "./middleware/error.middleware.js";

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors({ 
    origin: process.env.CORS_ORIGIN || "http://localhost:5173", 
    credentials: true 
}));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: "Too many requests from this IP, please try again after 15 minutes",
});
app.use("/api/", limiter);

// Request Logging
app.use(morgan("dev"));

// Body Parsers
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// Routes Import
import authRouter from "./routes/auth.routes.js";
import taskRouter from "./routes/task.routes.js";

// Health Check
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({ status: "OK", message: "Server is running" });
});

// Routes Declaration
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/tasks", taskRouter);

// Centralized Error Handling
app.use(errorMiddleware);

export { app };
