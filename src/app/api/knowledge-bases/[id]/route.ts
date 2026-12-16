import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { isObjectIdOrHexString } from "mongoose";

import { auth } from "@/lib/auth"
import { connectDB } from "@/lib/mongodb";
import KnowledgeBase from "@/models/knowledge-base.model";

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

        if (!isObjectIdOrHexString(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid Knowledge Base ID" },
                { status: 400 }
            );
        }

        const body = await request.json();

        const updates: {
            name?: string;
            description?: string;
        } = {};

        if (body.name !== undefined) {
            if (typeof body.name !== "string" || !body.name.trim()) {
                return NextResponse.json(
                    { success: false, message: "Invalid name" },
                    { status: 400 }
                );
            }

            if (body.name.trim().length > 100) {
                return NextResponse.json(
                    { success: false, message: "Name cannot exceed 100 characters" },
                    { status: 400 }
                );
            }
            updates.name = body.name.trim();
        }

        if (body.description !== undefined) {
            if (typeof body.description !== "string" || !body.description.trim()) {
                return NextResponse.json(
                    { success: false, message: "Invalid description" },
                    { status: 400 }
                );
            }

            if (body.description.trim().length > 500) {
                return NextResponse.json(
                    { success: false, message: "Description cannot exceed 100 characters" },
                    { status: 400 }
                );
            }
            updates.description = body.description.trim();
        }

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