import { z } from "zod";
import { isObjectIdOrHexString } from "mongoose";

export const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4 MB in bytes

export const objectIdSchema = z
  .string()
  .refine((val) => isObjectIdOrHexString(val), {
    message: "Invalid Knowledge Base ID",
  });

export const createKnowledgeBaseSchema = z.object({
  name: z
    .string({ message: "Knowledge base name is required" })
    .trim()
    .min(1, "Knowledge base name is required")
    .max(100, "Name cannot exceed 100 characters"),
  description: z
    .string({ message: "Invalid description" })
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional()
    .default(""),
});

export const updateKnowledgeBaseSchema = z.object({
  name: z
    .string({ message: "Invalid name" })
    .trim()
    .min(1, "Invalid name")
    .max(100, "Name cannot exceed 100 characters")
    .optional(),
  description: z
    .string({ message: "Invalid description" })
    .trim()
    .min(1, "Invalid description")
    .max(500, "Description cannot exceed 500 characters")
    .optional(),
});

export const uploadDocumentSchema = z.object({
  file: z
    .instanceof(File, { message: "Please upload a file" })
    .refine((file) => file.type === "application/pdf", {
      message: "Only PDF files are allowed",
    })
    .refine((file) => file.size > 0, {
      message: "Uploaded PDF file is empty",
    })
    .refine((file) => file.size <= MAX_FILE_SIZE, {
      message: "File size must not exceed 4 MB",
    }),
});
