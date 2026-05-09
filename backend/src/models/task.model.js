import mongoose, { Schema } from "mongoose";

const taskSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        type: {
            type: String,
            enum: ["uppercase", "lowercase", "reverse", "word_count"],
            required: true,
        },
        inputText: {
            type: String,
            required: true,
        },
        outputText: {
            type: String,
            default: null,
        },
        status: {
            type: String,
            enum: ["pending", "running", "success", "failed"],
            default: "pending",
        },
    },
    { timestamps: true }
);

export const Task = mongoose.model("Task", taskSchema);
