import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { Buffer } from "node:buffer";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import {
  objectIdSchema,
  uploadDocumentSchema,
} from "@/lib/validations/knowledge-base";
import KnowledgeBase from "@/models/knowledge-base.model";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    // 1. Authenticate user
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Validate Knowledge Base ID from URL [id]
    const { id } = await context.params;

    const idParsed = objectIdSchema.safeParse(id);
    if (!idParsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: idParsed.error.issues[0]?.message || "Invalid knowledge base ID",
        },
        { status: 400 }
      );
    }

    // 3. Connect DB & verify Knowledge Base ownership
    await connectDB();

    const knowledgeBase = await KnowledgeBase.findOne({
      _id: id,
      ownerId: session.user.id,
    });

    if (!knowledgeBase) {
      return NextResponse.json(
        { success: false, message: "Knowledge base not found" },
        { status: 404 }
      );
    }

    // 4. Parse multipart FormData & validate the file
    const formData = await request.formData();
    const parsedFile = uploadDocumentSchema.safeParse({
      file: formData.get("file"),
    });

    if (!parsedFile.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsedFile.error.issues[0]?.message || "Invalid file",
        },
        { status: 400 }
      );
    }

    const { file } = parsedFile.data;

    // 7. Convert File into Node.js Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Temporary testing
    console.log("File size:", file.size);
    console.log("ArrayBuffer size:", arrayBuffer.byteLength);
    console.log("Buffer size:", buffer.length);
    console.log("Buffer:", buffer);

    // 8. Temporary response
    return NextResponse.json(
      {
        success: true,
        message: "PDF validated successfully",
        data: {
          name: file.name,
          size: file.size,
          type: file.type,
          knowledgeBaseId: knowledgeBase._id,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Document upload validation error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to process uploaded file" },
      { status: 500 }
    );
  }
}