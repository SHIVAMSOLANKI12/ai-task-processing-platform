import { ApiError } from "../utils/ApiError.js";

/**
 * @description Validates task creation request body
 */
export const validateTaskCreate = (req, res, next) => {
    const { type, inputText } = req.body;

    if (!type || !inputText) {
        throw new ApiError(400, "Type and inputText are required");
    }

    const allowedTypes = ["uppercase", "lowercase", "reverse", "word_count"];
    if (!allowedTypes.includes(type)) {
        throw new ApiError(400, `Invalid task type. Allowed: ${allowedTypes.join(", ")}`);
    }

    if (inputText.trim().length === 0) {
        throw new ApiError(400, "inputText cannot be empty");
    }

    next();
};
