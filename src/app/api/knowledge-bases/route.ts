import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import KnowledgeBase from "@/models/knowledge-base.model";


export async function POST(request: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { name, description } = body;

        if (typeof name !== "string" || !name.trim()) {
            return NextResponse.json(
                { success: false, message: "Knowledge base name is required" },
                { status: 400 }
            );
        }
        if(
            description !== undefined &&
            typeof description !== "string"
        ) {
            return NextResponse.json(
                {success: false, message: "Invalid description"},
                {status: 400}
            );
        }

        await connectDB();

        const knowledgeBase = await KnowledgeBase.create({
            name: name.trim(),
            description: description?.trim() || "",
            ownerId: session.user.id,
        });

        return NextResponse.json(
            {
                success: true,
                message:"Knowledge base created successfully",
                data: knowledgeBase,
            },
            {status: 201}
        );
    }catch(error){
        console.error("Create knowledge base error:", error);

        return NextResponse.json(
            {success: false, message: "Failed to create knowledge base"},
            {status: 500}
        );
    }
}

export async function GET() {
    try{
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if(!session){
            return NextResponse.json(
                {success: false, message: "unauthorized"},
                {status: 401}
            );
        }

        await connectDB();

        const knowledgeBases = await KnowledgeBase.find({
            ownerId: session.user.id,
        }).sort({createdAt: -1})

        return NextResponse.json(
            {
                success: true,
                count: knowledgeBases.length,
                data: knowledgeBases,
            },
            {status: 200}
        );
    }catch(error){
        console.error("Get knowledge bases error:",error);

        return NextResponse.json(
            {success: false, message: "Failed to fetch knowledge bases"},
            {status: 500}
        );
    }
}