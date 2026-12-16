import { Schema, model, models } from "mongoose";


const knowledgeBaseSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,

        },
        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: 500,
        },
        ownerId: {
            type: String,
            required: true,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

const KnowledgeBase =
    models.KnowledgeBase ||
    model("KnowledgeBase", knowledgeBaseSchema);

export default KnowledgeBase;