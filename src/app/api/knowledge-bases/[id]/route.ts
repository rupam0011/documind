import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import {
    objectIdSchema,
    updateKnowledgeBaseSchema,
} from "@/lib/validations/knowledge-base";
import KnowledgeBase from "@/models/knowledge-base.model";
import { isObjectIdOrHexString } from "mongoose";

interface RouteContext {
    params: Promise<{ id: string }>;
}

export async function PATCH(
    request: NextRequest,
    { params }: RouteContext
) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        const idParsed = objectIdSchema.safeParse(id);
        if (!idParsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: idParsed.error.issues[0]?.message || "Invalid Knowledge Base ID",
                },
                { status: 400 }
            );
        }

        const body = await request.json();
        const parsed = updateKnowledgeBaseSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid input",
                },
                { status: 400 }
            );
        }

        const updates = parsed.data;

        await connectDB();

        const updatedKnowledgeBase = await KnowledgeBase.findOneAndUpdate(
            {
                _id: id,
                ownerId: session.user.id,
            },
            {
                $set: updates,
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedKnowledgeBase) {
            return NextResponse.json(
                { success: false, message: "Knowledge Base not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Knowledge Base updated successfully",
                data: updatedKnowledgeBase,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Update Knowledge Base error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update Knowledge Base" },
            { status: 500 }
        );
    }
}


export async function DELETE(
    request: NextRequest,
    { params }: RouteContext
) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }
        const { id } = await params;

        if (!isObjectIdOrHexString(id)) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const deletedKnowlegeBase = await KnowledgeBase.findOneAndDelete({
            _id: id,
            ownerId: session.user.id,
        });

        if (!deletedKnowlegeBase) {
            return NextResponse.json(
                { success: false, message: "Knowledge Base not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Knowledge Base deleted successfully",
            },
            { status: 200 }

        );
    } catch (error) {
        console.error("Delete Knowledge Base error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete Knowledge Base" },
            { status: 500 }
        );
    }
}