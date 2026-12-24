import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { createKnowledgeBaseSchema } from "@/lib/validations/knowledge-base";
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
        const parsed = createKnowledgeBaseSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid input",
                },
                { status: 400 }
            );
        }

        const { name, description } = parsed.data;

        await connectDB();

        const knowledgeBase = await KnowledgeBase.create({
            name,
            description,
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