
import { model, models, Schema } from "mongoose";


const documentSchema = new Schema(
    {
        knowledgeBaseId:{
            type: Schema.Types.ObjectId,
            ref: "KnowledgeBase",
            required: true,
            index: true,
        },
        ownerId:{
            type: String,
            required: true,
            index: true,
        },
        name:{
            type: String,
            required: true,
            trim: true,
        },
        fileUrl:{
            type: String,
            required: true
        },
        publicId: {
            type: String,
            required: true,
        },

        fileSize: {
            type: Number,
            required: true,
        },

        mimeType: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const Document = models.Document || model("Document", documentSchema);

export default Document;